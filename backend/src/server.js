import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import crypto from 'crypto';
import dotenv from 'dotenv';
import prisma from './lib/prisma.js';
import authRoutes from './routes/authRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import stripeRoutes from './routes/stripeRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import socialRoutes from './routes/socialRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import { handleWebhook } from './controllers/stripeController.js';

dotenv.config();

// ========================================
// STARTUP VALIDATION
// ========================================
if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set. Exiting.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// Trust first proxy (Vercel / reverse proxy) for correct client IP handling in rate limiters
app.set('trust proxy', 1);

// ========================================
// COMPRESSION GZIP
// ========================================
try {
  app.use(compression({ level: 6, threshold: 1024 }));
} catch (e) {
  console.error('Compression middleware error:', e.message);
}

// ========================================
// CORS
// ========================================
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://budgetpro.fr',
  'https://www.budgetpro.fr',
  'https://budgetpro.vercel.app',
  'https://budgetpro-webmasternft-8701s-projects.vercel.app',
  process.env.CORS_ORIGIN
].filter(Boolean);

app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true);

    const isAllowed = allowedOrigins.includes(origin)
      || origin.endsWith('.budgetpro.fr')
      || origin.endsWith('.vercel.app') && origin.includes('budgetpro');

    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Range', 'X-Content-Range']
}));

app.options('*', cors());

// ========================================
// SECURITY HEADERS (Helmet + CSP)
// ========================================
try {
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com", "https://www.googletagmanager.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
        imgSrc: ["'self'", "data:", "https://images.unsplash.com", "https://*.stripe.com", "https://www.google-analytics.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
        connectSrc: ["'self'", "https://api.stripe.com", "https://www.google-analytics.com", "https://region1.google-analytics.com", "https://fonts.googleapis.com", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com", "https://images.unsplash.com", "https://*.sentry.io", "https://*.ingest.de.sentry.io"],
        frameSrc: ["'self'", "https://js.stripe.com", "https://hooks.stripe.com"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      }
    }
  }));
} catch (e) {
  console.error('Helmet middleware error:', e.message);
}

// ========================================
// RATE LIMITING
// ========================================
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de requêtes. Veuillez réessayer dans une minute.' }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes.' }
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de tentatives d\'inscription. Veuillez réessayer plus tard.' }
});

app.use('/api/', globalLimiter);

// ========================================
// STRIPE WEBHOOK (raw body, before express.json)
// ========================================
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleWebhook);

// ========================================
// BODY PARSER
// ========================================
app.use(express.json());

// ========================================
// REQUEST LOGGING
// ========================================
let requestCounter = 0;
app.use((req, res, next) => {
  const requestId = `req_${Date.now()}_${++requestCounter}`;
  req.requestId = requestId;
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      id: requestId,
      method: req.method,
      path: req.originalUrl?.split('?')[0],
      status: res.statusCode,
      duration: `${duration}ms`,
      userId: req.userId || null,
    };
    if (res.statusCode >= 400 || duration > 5000) {
      console.warn('[REQ]', JSON.stringify(logData));
    } else if (!req.originalUrl?.includes('/health') && !req.originalUrl?.includes('/test-db')) {
      console.log('[REQ]', JSON.stringify(logData));
    }
  });

  next();
});

// ========================================
// AUTH RATE LIMITERS (before auth routes)
// ========================================
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', registerLimiter);

// Rate limiter for email verification (prevent brute force on tokens)
const verificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de tentatives de vérification. Veuillez réessayer dans 15 minutes.' }
});
app.use('/api/auth/verify-email', verificationLimiter);

// Rate limiter for resend verification (prevent email bombing)
const resendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 emails per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de demandes de renvoi. Veuillez réessayer dans une heure.' }
});
app.use('/api/auth/resend-verification', resendLimiter);

// Rate limiter for password reset (prevent abuse)
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 attempts per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de demandes de réinitialisation. Veuillez réessayer dans une heure.' }
});
app.use('/api/auth/forgot-password', passwordResetLimiter);
app.use('/api/auth/reset-password', passwordResetLimiter);

// ========================================
// ROUTES
// ========================================
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'BudgetPro API v1.0',
    endpoints: { health: '/api/health', auth: '/api/auth', budgets: '/api/budgets', blog: '/api/blog' }
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'BudgetPro API is running' });
});

app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', message: 'BudgetPro API is running', db: 'connected' });
  } catch {
    res.status(503).json({ status: 'degraded', message: 'BudgetPro API is running', db: 'disconnected' });
  }
});

app.get('/api/test-db', async (req, res) => {
  try {
    const count = await prisma.budget.count();
    res.json({ success: true, budgetCount: count });
  } catch {
    res.status(500).json({ success: false, message: 'Database connection failed' });
  }
});

// Admin rate limiter - 10 requests per 15 minutes
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de requêtes admin. Réessayez plus tard.' }
});

app.get('/api/admin/users', adminLimiter, async (req, res) => {
  try {
    // SECURITY: Only accept secret from headers, never from query params (URLs are logged)
    const secret = req.headers['x-admin-secret'];

    if (!secret || !process.env.ADMIN_SECRET) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    // Constant-time comparison to prevent timing attacks
    const secretBuffer = Buffer.from(secret);
    const envSecretBuffer = Buffer.from(process.env.ADMIN_SECRET);
    if (secretBuffer.length !== envSecretBuffer.length || !crypto.timingSafeEqual(secretBuffer, envSecretBuffer)) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const totalUsers = await prisma.user.count();
    const verifiedUsers = await prisma.user.count({ where: { emailVerified: true } });

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        emailVerified: true,
        createdAt: true,
        trialEndsAt: true
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    // Mask emails for privacy (show only first 3 chars + domain)
    const maskedUsers = users.map(user => ({
      ...user,
      email: user.email.replace(/^(.{3}).*@/, '$1***@')
    }));

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayUsers = await prisma.user.count({
      where: { createdAt: { gte: today } }
    });

    res.json({
      success: true,
      stats: { total: totalUsers, verified: verifiedUsers, unverified: totalUsers - verifiedUsers, today: todayUsers },
      users: maskedUsers
    });
  } catch {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/comments', commentRoutes);

// ========================================
// ERROR HANDLER
// ========================================
app.use((err, req, res, next) => {
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ success: false, message: 'CORS origin not allowed' });
  }
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ========================================
// GLOBAL ERROR HANDLERS
// ========================================
process.on('unhandledRejection', (reason, promise) => {
  console.error('[UNHANDLED REJECTION]', {
    reason: reason instanceof Error ? reason.message : reason,
    stack: reason instanceof Error ? reason.stack : undefined,
    promise: promise.toString()
  });
  // Ne pas crasher le serveur, juste logger
});

process.on('uncaughtException', (error) => {
  console.error('[UNCAUGHT EXCEPTION]', {
    message: error.message,
    stack: error.stack
  });
  // Pour les exceptions non gérées critiques, on ferme proprement
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// ========================================
// GRACEFUL SHUTDOWN
// ========================================
const gracefulShutdown = async (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);
  try {
    await prisma.$disconnect();
  } catch (e) {
    console.error('Error disconnecting Prisma:', e.message);
  }
  process.exit(signal === 'UNCAUGHT_EXCEPTION' ? 1 : 0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Démarrage local uniquement (pas sur Vercel)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
  });
}

export const config = { maxDuration: 60 };

export default app;
