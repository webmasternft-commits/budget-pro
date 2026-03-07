import { z } from 'zod';

// Schémas d'authentification
export const registerSchema = z.object({
  email: z
    .string()
    .email('Format d\'email invalide')
    .max(255, 'Email trop long')
    .transform(val => val.toLowerCase().trim()),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .max(100, 'Mot de passe trop long')
    .regex(/[a-zA-Z]/, 'Le mot de passe doit contenir au moins une lettre')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre'),
  firstName: z
    .string()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(50, 'Prénom trop long')
    .transform(val => val.trim()),
  lastName: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(50, 'Nom trop long')
    .transform(val => val.trim())
});

export const loginSchema = z.object({
  email: z
    .string()
    .email('Format d\'email invalide')
    .transform(val => val.toLowerCase().trim()),
  password: z
    .string()
    .min(1, 'Mot de passe requis')
});

// Schémas de budget
const budgetItemSchema = z.object({
  type: z.string().max(100).optional(),
  facture: z.string().max(100).optional(),
  achat: z.string().max(100).optional(),
  prevu: z.union([z.number(), z.string()]).transform(val => parseFloat(val) || 0),
  reel: z.union([z.number(), z.string()]).transform(val => parseFloat(val) || 0)
});

export const budgetDataSchema = z.object({
  revenus: z.array(budgetItemSchema).default([]),
  depensesFixes: z.array(budgetItemSchema).default([]),
  depensesVariables: z.array(budgetItemSchema).default([]),
  epargne: z.array(budgetItemSchema).default([])
});

export const budgetParamsSchema = z.object({
  month: z.string().min(1, 'Mois requis'),
  year: z.string().transform(val => parseInt(val)).refine(val => val >= 2000 && val <= 2100, {
    message: 'Année invalide'
  })
});

// Schémas Stripe
export const checkoutSchema = z.object({
  plan: z.enum(['free', 'pro', 'enterprise'], {
    errorMap: () => ({ message: 'Plan invalide' })
  }),
  billingCycle: z.enum(['monthly', 'annual'], {
    errorMap: () => ({ message: 'Cycle de facturation invalide' })
  })
});

// Middleware de validation
export const validate = (schema) => {
  return async (req, res, next) => {
    try {
      const validated = await schema.parseAsync(req.body);
      req.body = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }));
        
        return res.status(400).json({
          success: false,
          message: errors[0]?.message || 'Données invalides',
          errors
        });
      }
      next(error);
    }
  };
};

export const validateParams = (schema) => {
  return async (req, res, next) => {
    try {
      const validated = await schema.parseAsync(req.params);
      req.params = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: error.errors[0]?.message || 'Paramètres invalides'
        });
      }
      next(error);
    }
  };
};

export default {
  registerSchema,
  loginSchema,
  budgetDataSchema,
  budgetParamsSchema,
  checkoutSchema,
  validate,
  validateParams
};
