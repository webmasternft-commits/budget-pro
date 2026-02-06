import express from 'express';
import {
  getBudget,
  saveBudget,
  getAllBudgets,
  deleteBudget
} from '../controllers/budgetController.js';
import { authMiddleware } from '../middleware/auth.js';
import { trialCheckMiddleware } from '../middleware/trialCheck.js';
import { 
  loadSubscription, 
  requireLimit, 
  requireFeature,
  FEATURES,
  PLAN_LIMITS
} from '../middleware/subscription.js';
import { validateParams, budgetParamsSchema } from '../lib/validation.js';
import prisma from '../lib/prisma.js';

const router = express.Router();

// All routes require authentication, trial check, and subscription loading
router.use(authMiddleware);
router.use(trialCheckMiddleware); // Vérifie si l'essai est expiré
router.use(loadSubscription);

// Middleware pour vérifier la limite uniquement pour les NOUVEAUX budgets
const checkBudgetLimit = async (req, res, next) => {
  try {
    const { month, year } = req.params;
    const yearInt = parseInt(year);
    const portfolioId = req.query.portfolioId || req.body?.portfolioId || 'personal';
    
    // Vérifier si le budget existe déjà (mise à jour)
    const existingBudget = await prisma.budget.findUnique({
      where: {
        userId_portfolioId_month_year: {
          userId: req.userId,
          portfolioId,
          month,
          year: yearInt
        }
      }
    });
    
    // Si le budget existe, c'est une mise à jour - pas de vérification de limite
    if (existingBudget) {
      return next();
    }
    
    // C'est une création - vérifier la limite
    const currentCount = await prisma.budget.count({
      where: { userId: req.userId }
    });
    
    const limits = PLAN_LIMITS[req.plan] || PLAN_LIMITS.free;
    const maxBudgets = limits.maxBudgets;
    
    // -1 signifie illimité
    if (maxBudgets !== -1 && currentCount >= maxBudgets) {
      return res.status(403).json({
        success: false,
        error: 'limit_reached',
        message: `Vous avez atteint la limite de ${maxBudgets} budget(s) pour votre plan. Passez à un plan supérieur pour créer plus de budgets.`,
        currentPlan: req.plan,
        upgradeRequired: true
      });
    }
    
    next();
  } catch (error) {
    console.error('Error checking budget limit:', error);
    next(error);
  }
};

// GET all budgets - disponible pour tous
router.get('/', getAllBudgets);

// GET single budget - disponible pour tous
router.get('/:month/:year', validateParams(budgetParamsSchema), getBudget);

// POST (create/update) budget - vérifie la limite uniquement pour les créations
router.post(
  '/:month/:year', 
  validateParams(budgetParamsSchema),
  checkBudgetLimit,
  saveBudget
);

// DELETE budget - disponible pour tous
router.delete('/:month/:year', validateParams(budgetParamsSchema), deleteBudget);

export default router;
