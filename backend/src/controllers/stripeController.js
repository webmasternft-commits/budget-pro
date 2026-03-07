import Stripe from 'stripe';
import prisma from '../lib/prisma.js';
import { sendPaymentFailedEmail } from '../lib/emailService.js';

// Initialize Stripe only if key is provided
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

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

    const { priceId, plan } = req.body;
    const userId = req.userId;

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
    const checkoutPlan = plan || 'pro';
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.CORS_ORIGIN}/checkout/success?session_id={CHECKOUT_SESSION_ID}&plan=${checkoutPlan}`,
      cancel_url: `${process.env.CORS_ORIGIN}/pricing?canceled=true&plan=${checkoutPlan}`,
      metadata: {
        userId: user.id,
          plan: checkoutPlan
      },
      subscription_data: {
        trial_period_days: (checkoutPlan === 'pro' || checkoutPlan === 'enterprise') ? 7 : 0,
        metadata: {
          userId: user.id,
          plan: checkoutPlan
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
      return_url: `${process.env.CORS_ORIGIN}/dashboard`,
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
  const userId = subscription.metadata?.userId;
  const plan = subscription.metadata?.plan;

  if (!userId) {
    // Throw error to trigger webhook retry - this is a critical issue
    throw new Error('Subscription update but no userId in metadata - subscription: ' + subscription.id);
  }

  // Vérifier que subscription.items.data existe et contient des éléments
  const subscriptionItem = subscription.items?.data?.[0];
  if (!subscriptionItem) {
    throw new Error('Subscription has no items - subscription: ' + subscription.id);
  }

  const subscriptionData = {
    userId,
    stripeSubscriptionId: subscription.id,
    stripePriceId: subscriptionItem.price.id,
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
