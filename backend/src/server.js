import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import stripeRoutes from './routes/stripeRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import socialRoutes from './routes/socialRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import { handleWebhook } from './controllers/stripeController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ========================================
// COMPRESSION GZIP
// ========================================
// Compression gzip
try {
  app.use(compression({ level: 6, threshold: 1024 }));
} catch (e) {
  console.error('Compression middleware error:', e.message);
}

// ========================================
// RATE LIMITING
// ========================================
// Rate limiter global : 100 requêtes par minute par IP
const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de requêtes. Veuillez réessayer dans une minute.'
  }
});

// Rate limiter strict pour l'authentification : 10 tentatives par 15 min
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes.'
  }
});

// Rate limiter pour la création de compte : 5 par heure par IP
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de tentatives d\'inscription. Veuillez réessayer plus tard.'
  }
});

// Appliquer le rate limiter global
app.use('/api/', globalLimiter);

// Route racine
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'BudgetPro API v1.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      budgets: '/api/budgets',
      blog: '/api/blog'
    }
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'BudgetPro API is running' });
});

// Test DB connection
app.get('/api/test-db', async (req, res) => {
  try {
    const { PrismaClient } = await import('@prisma/client');
    const testPrisma = new PrismaClient();
    const count = await testPrisma.budget.count();
    await testPrisma.$disconnect();
    res.json({ success: true, budgetCount: count });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      stack: error.stack 
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'BudgetPro API is running' });
});

// Admin endpoint - stats utilisateurs (protégé par CRON_SECRET)
app.get('/api/admin/users', async (req, res) => {
  try {
    const secret = req.query.secret;
    if (secret !== process.env.CRON_SECRET) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    
    const totalUsers = await prisma.user.count();
    const verifiedUsers = await prisma.user.count({ where: { emailVerified: true } });
    
    const users = await prisma.user.findMany({
      select: {
        email: true,
        firstName: true,
        lastName: true,
        emailVerified: true,
        createdAt: true,
        trialEndsAt: true
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    // Inscriptions aujourd'hui
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayUsers = await prisma.user.count({
      where: { createdAt: { gte: today } }
    });

    await prisma.$disconnect();

    res.json({
      success: true,
      stats: {
        total: totalUsers,
        verified: verifiedUsers,
        unverified: totalUsers - verifiedUsers,
        today: todayUsers
      },
      users
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// CORS - accepter plusieurs origines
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
    // Permettre les requêtes sans origin (comme les appels API directs)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.some(allowed => origin.includes('budgetpro') || origin.includes('localhost') || allowed === origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Permettre toutes les origines pour l'instant
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Range', 'X-Content-Range']
}));

// Handle preflight OPTIONS requests
app.options('*', cors());

// ========================================
// SECURITY HEADERS (Helmet) - après CORS
// ========================================
// Security headers
try {
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false
  }));
} catch (e) {
  console.error('Helmet middleware error:', e.message);
}

// Stripe webhook needs raw body (before express.json())
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleWebhook);

app.use(express.json());

// Appliquer les rate limiters stricts sur auth
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', registerLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/comments', commentRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Démarrage local uniquement (pas sur Vercel)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  });
}

// Config Vercel - augmenter le timeout pour les CRON (génération articles OpenAI)
export const config = {
  maxDuration: 60
};

// Export pour Vercel serverless
export default app;
