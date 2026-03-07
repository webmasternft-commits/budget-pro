import Stripe from 'stripe';
import prisma from '../lib/prisma.js';
import { sendPaymentFailedEmail } from '../lib/emailService.js';

// Initialize Stripe only if key is provided
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

const CHECKOUT_REDIRECT_BASE_URL = (
  process.env.FRONTEND_APP_URL
  || process.env.PUBLIC_APP_URL
  || String(process.env.CORS_ORIGIN || '').split(',')[0]
  || 'https://budgetpro.fr'
).trim().replace(/\/+$/, '');

const STRIPE_PRICE_IDS = Object.freeze({
  pro: Object.freeze({
    monthly: process.env.STRIPE_PRICE_ID_PRO_MONTHLY || process.env.STRIPE_PRICE_ID_PRO || 'price_1SxW89EUgsgx33NQY7X5KRN7',
    annual: process.env.STRIPE_PRICE_ID_PRO_ANNUAL || 'price_1SxW9hEUgsgx33NQS6wuR9JK',
  }),
  enterprise: Object.freeze({
    monthly: process.env.STRIPE_PRICE_ID_ENTERPRISE_MONTHLY || process.env.STRIPE_PRICE_ID_BUSINESS || 'price_1SxZwwEUgsgx33NQfeFeqAZY',
    annual: process.env.STRIPE_PRICE_ID_ENTERPRISE_ANNUAL || 'price_1SxZyGEUgsgx33NQijxjo8oY',
  }),
});

const PLAN_BY_PRICE_ID = Object.freeze(
  Object.entries(STRIPE_PRICE_IDS).reduce((acc, [plan, cycles]) => {
    Object.values(cycles).forEach((priceId) => {
      if (priceId) acc[priceId] = plan;
    });
    return acc;
  }, {})
);

export const resolveCheckoutPriceId = (plan, billingCycle) => {
  if (!plan || plan === 'free') return null;
  return STRIPE_PRICE_IDS[plan]?.[billingCycle] || null;
};

export const resolvePlanFromPriceId = (priceId) => PLAN_BY_PRICE_ID[priceId] || null;

// Database-backed webhook idempotency (works with serverless/multiple instances)
async function isEventProcessed(eventId) {
  const existing = await prisma.webhookEvent.findUnique({
    where: { eventId }
  });
  return !!existing;
}

async function markEventProcessed(eventId, eventType) {
  try {
    await prisma.webhookEvent.create({
      data: { eventId, eventType }
    });
  } catch (error) {
    // Ignore duplicate key error (another instance processed it)
    if (error.code !== 'P2002') throw error;
  }
}

// Cleanup old webhook events (run periodically via cron)
async function cleanupOldWebhookEvents() {
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  await prisma.webhookEvent.deleteMany({
    where: { processedAt: { lt: oneWeekAgo } }
  });
}

// Create Checkout Session
export const createCheckoutSession = async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({
        success: false,
        message: 'Stripe is not configured. Please contact support.'
      });
    }

    const { plan, billingCycle } = req.body;
    const userId = req.userId;
    const safePlan = String(plan || '').toLowerCase();
    const safeBillingCycle = String(billingCycle || '').toLowerCase();

    if (safePlan === 'free') {
      return res.status(400).json({
        success: false,
        message: 'Le plan gratuit ne nécessite pas de checkout Stripe'
      });
    }

    const resolvedPriceId = resolveCheckoutPriceId(safePlan, safeBillingCycle);
    if (!resolvedPriceId) {
      return res.status(400).json({
        success: false,
        message: 'Combinaison plan/cycle de facturation invalide'
      });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Create or get Stripe customer
    let customerId = user.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          userId: user.id
        }
      });
      customerId = customer.id;

      // Update user with Stripe customer ID
      await prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customerId }
      });
    }

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: resolvedPriceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${CHECKOUT_REDIRECT_BASE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}&plan=${safePlan}&cycle=${safeBillingCycle}`,
      cancel_url: `${CHECKOUT_REDIRECT_BASE_URL}/pricing?canceled=true&plan=${safePlan}&cycle=${safeBillingCycle}`,
      metadata: {
        userId: user.id,
        plan: safePlan,
        billingCycle: safeBillingCycle
      },
      subscription_data: {
        trial_period_days: 7,
        metadata: {
          userId: user.id,
          plan: safePlan,
          billingCycle: safeBillingCycle
        }
      }
    });

    res.json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url
      }
    });
  } catch (error) {
    console.error('Create checkout session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create checkout session',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Create Customer Portal Session
export const createPortalSession = async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({
        success: false,
        message: 'Stripe is not configured. Please contact support.'
      });
    }

    const userId = req.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || !user.stripeCustomerId) {
      return res.status(400).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${CHECKOUT_REDIRECT_BASE_URL}/dashboard`,
    });

    res.json({
      success: true,
      data: {
        url: session.url
      }
    });
  } catch (error) {
    console.error('Create portal session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create portal session',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get User Subscription
export const getSubscription = async (req, res) => {
  try {
    const userId = req.userId;

    const subscription = await prisma.subscription.findUnique({
      where: { userId }
    });

    if (!subscription) {
      return res.json({
        success: true,
        data: {
          subscription: null,
          plan: 'free'
        }
      });
    }

    res.json({
      success: true,
      data: {
        subscription,
        plan: subscription.plan
      }
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get subscription',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Webhook Handler
export const handleWebhook = async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ success: false, message: 'Stripe is not configured' });
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error('STRIPE_WEBHOOK_SECRET is not configured');
    return res.status(503).json({ success: false, message: 'Webhook not configured' });
  }

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ success: false, message: 'Webhook signature verification failed' });
  }

  // Idempotency: skip duplicate events (database-backed for serverless)
  try {
    if (await isEventProcessed(event.id)) {
      console.log(`[WEBHOOK] Duplicate event skipped: ${event.id} (${event.type})`);
      return res.json({ received: true, duplicate: true });
    }
  } catch (dbError) {
    console.error(`[WEBHOOK] Idempotency check failed:`, dbError.message);
    // Continue processing - better to risk duplicate than miss event
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object);
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;

      default:
        console.log(`[WEBHOOK] Unhandled event type: ${event.type}`);
    }

    // Mark event as processed in database
    await markEventProcessed(event.id, event.type);
    res.json({ received: true });
  } catch (error) {
    console.error(`[WEBHOOK] Handler error for ${event.id} (${event.type}):`, error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
};

// Helper functions
async function handleCheckoutCompleted(session) {
  const userId = session.metadata?.userId;
  const plan = session.metadata?.plan;

  if (!userId) {
    // Throw error to trigger webhook retry - this is a critical issue
    throw new Error('Checkout completed but no userId in metadata - session: ' + session.id);
  }

  if (!plan) {
    console.warn('Checkout completed without plan in metadata, will default to "pro":', session.id);
  }

  console.log('Checkout completed for user:', userId, 'plan:', plan || 'pro (default)');

  // Le subscription est créé automatiquement par Stripe via l'événement customer.subscription.created
  // qui est géré par handleSubscriptionUpdate, donc on log juste ici pour le suivi
}

async function handleSubscriptionUpdate(subscription) {
  const subscriptionItem = subscription.items?.data?.[0];
  if (!subscriptionItem) {
    throw new Error('Subscription has no items - subscription: ' + subscription.id);
  }

  let userId = subscription.metadata?.userId;
  if (!userId && subscription.customer) {
    const linkedUser = await prisma.user.findFirst({
      where: { stripeCustomerId: String(subscription.customer) },
      select: { id: true }
    });
    userId = linkedUser?.id || null;
  }

  if (!userId) {
    // Throw error to trigger webhook retry - this is a critical issue
    throw new Error('Subscription update but no userId metadata/customer mapping - subscription: ' + subscription.id);
  }

  const priceId = subscriptionItem.price.id;
  const inferredPlan = resolvePlanFromPriceId(priceId);
  const plan = subscription.metadata?.plan || inferredPlan;
  if (!plan) {
    throw new Error('Unable to infer plan from metadata or price id - subscription: ' + subscription.id);
  }

  const subscriptionData = {
    userId,
    stripeSubscriptionId: subscription.id,
    stripePriceId: priceId,
    stripeProductId: subscriptionItem.price.product,
    status: subscription.status,
    plan: plan || 'pro',
    currentPeriodStart: new Date(subscription.current_period_start * 1000),
    currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  };

  await prisma.subscription.upsert({
    where: { userId },
    update: subscriptionData,
    create: subscriptionData,
  });

  console.log('Subscription updated for user:', userId);
}

async function handleSubscriptionDeleted(subscription) {
  try {
    await prisma.subscription.delete({
      where: { stripeSubscriptionId: subscription.id },
    });
    console.log('Subscription deleted:', subscription.id);
  } catch (error) {
    // La subscription peut ne pas exister si elle n'a jamais été créée en base
    if (error.code === 'P2025') {
      console.log('Subscription not found in database, skipping delete:', subscription.id);
    } else {
      throw error;
    }
  }
}

async function handleInvoicePaymentSucceeded(invoice) {
  console.log('Invoice payment succeeded:', invoice.id);
}

async function handleInvoicePaymentFailed(invoice) {
  console.log('Invoice payment failed:', invoice.id);
  
  try {
    const customerId = invoice.customer;
    
    const user = await prisma.user.findFirst({
      where: { stripeCustomerId: customerId }
    });

    if (user) {
      await sendPaymentFailedEmail(user);
      console.log('Payment failed email sent to:', user.email);
    } else {
      console.log('No user found for Stripe customer:', customerId);
    }
  } catch (error) {
    console.error('Error handling payment failed:', error);
  }
}
