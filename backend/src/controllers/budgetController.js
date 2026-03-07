import prisma from '../lib/prisma.js';
import { createStreakService } from '../lib/gamification/streakService.js';

const streakService = createStreakService(prisma);

// Ordre des mois pour le tri chronologique
const MONTHS_ORDER = {
  'Janvier': 1, 'Février': 2, 'Mars': 3, 'Avril': 4,
  'Mai': 5, 'Juin': 6, 'Juillet': 7, 'Août': 8,
  'Septembre': 9, 'Octobre': 10, 'Novembre': 11, 'Décembre': 12
};

// Liste des mois valides
const VALID_MONTHS = Object.keys(MONTHS_ORDER);

// Validation du mois
const validateMonth = (month) => {
  if (!month || typeof month !== 'string') {
    return null;
  }
  // Normalize: capitalize first letter
  const normalized = month.charAt(0).toUpperCase() + month.slice(1).toLowerCase();
  return VALID_MONTHS.includes(normalized) ? normalized : null;
};

// Validation de l'année
const parseYear = (yearStr) => {
  const year = parseInt(yearStr);
  if (isNaN(year) || year < 2000 || year > 2100) {
    return null;
  }
  return year;
};

// Validation du portfolioId
const validatePortfolioId = (portfolioId) => {
  if (!portfolioId || typeof portfolioId !== 'string') {
    return 'personal';
  }
  // Sanitize: only allow alphanumeric, underscore, dash
  return portfolioId.replace(/[^a-zA-Z0-9_-]/g, '').substring(0, 50) || 'personal';
};

// Get budget for specific month/year (with optional portfolio)
export const getBudget = async (req, res) => {
  try {
    const { month: monthParam, year: yearStr } = req.params;
    const portfolioId = validatePortfolioId(req.query.portfolioId || req.body?.portfolioId);
    const userId = req.userId;

    const month = validateMonth(monthParam);
    if (month === null) {
      return res.status(400).json({
        success: false,
        message: 'Mois invalide (doit être un nom de mois français valide)'
      });
    }

    const year = parseYear(yearStr);
    if (year === null) {
      return res.status(400).json({
        success: false,
        message: 'Année invalide (doit être entre 2000 et 2100)'
      });
    }

    let budget = await prisma.budget.findUnique({
      where: {
        userId_portfolioId_month_year: {
          userId,
          portfolioId,
          month,
          year
        }
      }
    });

    // Create default budget if doesn't exist
    if (!budget) {
      budget = await prisma.budget.create({
        data: {
          userId,
          portfolioId,
          month,
          year,
          data: {
            revenus: [{ type: 'Salaire', prevu: 0, reel: 0 }],
            depensesFixes: [{ facture: 'Loyer', prevu: 0, reel: 0 }],
            depensesVariables: [{ achat: 'Courses', prevu: 0, reel: 0 }],
            epargne: [{ type: 'Épargne mensuelle', prevu: 0, reel: 0 }]
          }
        }
      });
    }

    res.json({
      success: true,
      data: { budget }
    });
  } catch (error) {
    console.error('Get budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get budget',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Save/Update budget (with optional portfolio)
export const saveBudget = async (req, res) => {
  try {
    const { month: monthParam, year: yearStr } = req.params;
    const { data, portfolioId: bodyPortfolioId } = req.body;
    const portfolioId = validatePortfolioId(req.query.portfolioId || bodyPortfolioId);
    const userId = req.userId;

    const month = validateMonth(monthParam);
    if (month === null) {
      return res.status(400).json({
        success: false,
        message: 'Mois invalide (doit être un nom de mois français valide)'
      });
    }

    const year = parseYear(yearStr);
    if (year === null) {
      return res.status(400).json({
        success: false,
        message: 'Année invalide (doit être entre 2000 et 2100)'
      });
    }

    const budget = await prisma.budget.upsert({
      where: {
        userId_portfolioId_month_year: {
          userId,
          portfolioId,
          month,
          year
        }
      },
      update: {
        data
      },
      create: {
        userId,
        portfolioId,
        month,
        year,
        data
      }
    });

    const timezoneHint = req.headers['x-timezone'];
    const streakMark = await streakService.markDaily(userId, { headerTimezone: timezoneHint });

    res.json({
      success: true,
      message: 'Budget saved successfully',
      data: {
        budget,
        streak: {
          daily_current: streakMark.state.daily.current,
          milestone_reached: streakMark.milestone,
        },
      }
    });
  } catch (error) {
    console.error('Save budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save budget',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get all budgets for user (with optional portfolio filter)
export const getAllBudgets = async (req, res) => {
  try {
    const userId = req.userId;
    const portfolioId = req.query.portfolioId;
    
    // Build where clause
    const whereClause = { userId };
    if (portfolioId) {
      whereClause.portfolioId = validatePortfolioId(portfolioId);
    }

    const budgets = await prisma.budget.findMany({
      where: whereClause,
      orderBy: [
        { year: 'desc' }
      ]
    });
    
    // Tri secondaire par mois chronologique (pas alphabétique)
    budgets.sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return (MONTHS_ORDER[a.month] || 0) - (MONTHS_ORDER[b.month] || 0);
    });

    res.json({
      success: true,
      data: { budgets }
    });
  } catch (error) {
    console.error('Get all budgets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get budgets',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Delete budget (with optional portfolio)
export const deleteBudget = async (req, res) => {
  try {
    const { month: monthParam, year: yearStr } = req.params;
    const portfolioId = validatePortfolioId(req.query.portfolioId || req.body?.portfolioId);
    const userId = req.userId;

    const month = validateMonth(monthParam);
    if (month === null) {
      return res.status(400).json({
        success: false,
        message: 'Mois invalide (doit être un nom de mois français valide)'
      });
    }

    const year = parseYear(yearStr);
    if (year === null) {
      return res.status(400).json({
        success: false,
        message: 'Année invalide (doit être entre 2000 et 2100)'
      });
    }

    await prisma.budget.delete({
      where: {
        userId_portfolioId_month_year: {
          userId,
          portfolioId,
          month,
          year
        }
      }
    });

    res.json({
      success: true,
      message: 'Budget deleted successfully'
    });
  } catch (error) {
    console.error('Delete budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete budget',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
