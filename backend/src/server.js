import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import stripeRoutes from './routes/stripeRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import socialRoutes from './routes/socialRoutes.js';
import { handleWebhook } from './controllers/stripeController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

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

// Stripe webhook needs raw body (before express.json())
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleWebhook);

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/social', socialRoutes);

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

// Export pour Vercel serverless
export default app;
