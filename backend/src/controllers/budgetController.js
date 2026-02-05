import prisma from '../lib/prisma.js';

// Ordre des mois pour le tri chronologique
const MONTHS_ORDER = {
  'Janvier': 1, 'Février': 2, 'Mars': 3, 'Avril': 4,
  'Mai': 5, 'Juin': 6, 'Juillet': 7, 'Août': 8,
  'Septembre': 9, 'Octobre': 10, 'Novembre': 11, 'Décembre': 12
};

// Validation de l'année
const parseYear = (yearStr) => {
  const year = parseInt(yearStr);
  if (isNaN(year) || year < 2000 || year > 2100) {
    return null;
  }
  return year;
};

// Get budget for specific month/year
export const getBudget = async (req, res) => {
  try {
    const { month, year: yearStr } = req.params;
    const userId = req.userId;
    
    const year = parseYear(yearStr);
    if (year === null) {
      return res.status(400).json({
        success: false,
        message: 'Année invalide (doit être entre 2000 et 2100)'
      });
    }

    let budget = await prisma.budget.findUnique({
      where: {
        userId_month_year: {
          userId,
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
      error: error.message
    });
  }
};

// Save/Update budget
export const saveBudget = async (req, res) => {
  try {
    const { month, year: yearStr } = req.params;
    const { data } = req.body;
    const userId = req.userId;
    
    const year = parseYear(yearStr);
    if (year === null) {
      return res.status(400).json({
        success: false,
        message: 'Année invalide (doit être entre 2000 et 2100)'
      });
    }

    const budget = await prisma.budget.upsert({
      where: {
        userId_month_year: {
          userId,
          month,
          year
        }
      },
      update: {
        data
      },
      create: {
        userId,
        month,
        year,
        data
      }
    });

    res.json({
      success: true,
      message: 'Budget saved successfully',
      data: { budget }
    });
  } catch (error) {
    console.error('Save budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save budget',
      error: error.message
    });
  }
};

// Get all budgets for user
export const getAllBudgets = async (req, res) => {
  try {
    const userId = req.userId;

    const budgets = await prisma.budget.findMany({
      where: { userId },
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
      error: error.message
    });
  }
};

// Delete budget
export const deleteBudget = async (req, res) => {
  try {
    const { month, year: yearStr } = req.params;
    const userId = req.userId;
    
    const year = parseYear(yearStr);
    if (year === null) {
      return res.status(400).json({
        success: false,
        message: 'Année invalide (doit être entre 2000 et 2100)'
      });
    }

    await prisma.budget.delete({
      where: {
        userId_month_year: {
          userId,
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
      error: error.message
    });
  }
};
