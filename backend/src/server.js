import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import stripeRoutes from './routes/stripeRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import { handleWebhook } from './controllers/stripeController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'BudgetPro API is running' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'BudgetPro API is running' });
});

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Stripe webhook needs raw body (before express.json())
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleWebhook);

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/blog', blogRoutes);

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
