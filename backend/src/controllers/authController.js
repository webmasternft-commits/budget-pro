import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import prisma from '../lib/prisma.js';
import { sendVerificationEmail, sendWelcomeEmail, sendNewUserNotification, sendPasswordResetEmail, sendPasswordChangedEmail } from '../lib/emailService.js';
import { regenerateChargeScheduleForUser } from './chargesController.js';

// Validation helpers
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPassword = (password) => {
  // Minimum 8 caractères, au moins une lettre et un chiffre
  return password.length >= 8 && /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
};

const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, 100); // Limite à 100 caractères
};

const ALLOWED_PROFESSIONAL_STATUSES = new Set(['salarie', 'independant', 'etudiant', 'retraite', 'sans_emploi']);
const ALLOWED_ACTIVITY_TYPES = new Set(['auto_entrepreneur', 'eurl', 'sasu', 'micro', 'liberal']);
const ALLOWED_SAVINGS_GOAL_TYPES = new Set(['urgence', 'projet', 'retraite', 'investissement', 'security']);
const ALLOWED_LEGAL_STATUSES = new Set(['micro', 'eurl', 'sasu', 'portage']);
const ALLOWED_PROFILE_GOALS = new Set(['comprendre_revenu_net', 'piloter_treso', 'anticiper_charges']);
const ALLOWED_URSSAF_FREQUENCY = new Set(['monthly', 'quarterly']);
const ALLOWED_VAT_REGIMES = new Set(['reel', 'simplifie']);

// Register
export const register = async (req, res) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();
    const password = req.body.password || '';
    const firstName = sanitizeString(req.body.firstName);
    const lastName = sanitizeString(req.body.lastName);

    // Validate input
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs sont requis'
      });
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Format d'email invalide"
      });
    }

    // Validate password strength
    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message: 'Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre'
      });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Cet email est déjà utilisé'
      });
    }

    // Hash password (12 rounds pour plus de sécurité)
    const hashedPassword = await bcrypt.hash(password, 12);

    // Générer un token de vérification d'email (64 caractères hex)
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 heures

    // Calculer la date de fin d'essai (7 jours après vérification - sera mis à jour lors de la vérification)
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 7);

    // Create user and default budget in a transaction (atomic operation)
    const now = new Date();
    const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

    const user = await prisma.$transaction(async (tx) => {
      // Create user avec emailVerified = false
      const newUser = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          emailVerified: false,
          verificationToken,
          verificationTokenExpiry,
          trialEndsAt,
          trialEmailsSent: 0
        }
      });

      // Create default budget for current month
      await tx.budget.create({
        data: {
          userId: newUser.id,
          month: months[now.getMonth()],
          year: now.getFullYear(),
          data: {
            revenus: [{ type: 'Salaire', prevu: 0, reel: 0 }],
            depensesFixes: [{ facture: 'Loyer', prevu: 0, reel: 0 }],
            depensesVariables: [{ achat: 'Courses', prevu: 0, reel: 0 }],
            epargne: [{ type: 'Épargne mensuelle', prevu: 0, reel: 0 }]
          }
        }
      });

      return newUser;
    });

    // Envoyer l'email de vérification
    const userForEmail = { firstName, lastName, email };
    sendVerificationEmail(userForEmail, verificationToken).catch(err => console.error('Verification email error:', err));

    // Notification admin
    sendNewUserNotification(userForEmail).catch(err => console.error('Admin notification error:', err));

    res.status(201).json({
      success: true,
      message: 'Inscription réussie ! Veuillez vérifier votre email pour activer votre compte.',
      requiresVerification: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          emailVerified: false
        }
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();
    const password = req.body.password || '';

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email et mot de passe requis'
      });
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Format d'email invalide"
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      // Message générique pour éviter l'énumération des comptes
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Vérifier si l'email est confirmé
    if (!user.emailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Veuillez confirmer votre adresse email avant de vous connecter.',
        requiresVerification: true,
        email: user.email
      });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          emailVerified: user.emailVerified,
          onboardingCompleted: user.onboardingCompleted
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Verify Email
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token de vérification manquant'
      });
    }

    // Trouver l'utilisateur avec ce token
    const user = await prisma.user.findUnique({
      where: { verificationToken: token }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Token de vérification invalide ou expiré'
      });
    }

    // Vérifier si le token n'est pas expiré (>= pour inclure le moment exact d'expiration)
    if (user.verificationTokenExpiry && new Date() >= user.verificationTokenExpiry) {
      return res.status(400).json({
        success: false,
        message: 'Le lien de vérification a expiré. Veuillez demander un nouveau lien.',
        expired: true
      });
    }

    // Vérifier si l'email est déjà confirmé
    if (user.emailVerified) {
      return res.status(200).json({
        success: true,
        message: 'Votre email est déjà confirmé. Vous pouvez vous connecter.',
        alreadyVerified: true
      });
    }

    // Mettre à jour la date de fin d'essai (7 jours à partir de maintenant)
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 7);

    // Marquer l'email comme vérifié
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verificationToken: null,
        verificationTokenExpiry: null,
        trialEndsAt // Démarrer l'essai maintenant
      }
    });

    // Envoyer l'email de bienvenue maintenant que l'email est vérifié
    const userForEmail = { firstName: user.firstName, lastName: user.lastName, email: user.email };
    sendWelcomeEmail(userForEmail).catch(err => console.error('Welcome email error:', err));

    // Générer un token JWT pour connecter l'utilisateur automatiquement
    const authToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Email vérifié avec succès ! Bienvenue sur BudgetPro.',
      data: {
        token: authToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          emailVerified: true,
          onboardingCompleted: user.onboardingCompleted
        }
      }
    });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la vérification de l'email",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Resend Verification Email
export const resendVerificationEmail = async (req, res) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Email invalide'
      });
    }

    // Trouver l'utilisateur
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      // Ne pas révéler si l'email existe ou non
      return res.status(200).json({
        success: true,
        message: 'Si cet email existe, un nouveau lien de vérification a été envoyé.'
      });
    }

    // Vérifier si l'email est déjà confirmé
    if (user.emailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Cet email est déjà vérifié. Vous pouvez vous connecter.'
      });
    }

    // Générer un nouveau token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 heures

    // Mettre à jour le token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        verificationToken,
        verificationTokenExpiry
      }
    });

    // Envoyer le nouvel email
    const userForEmail = { firstName: user.firstName, lastName: user.lastName, email: user.email };
    await sendVerificationEmail(userForEmail, verificationToken);

    res.json({
      success: true,
      message: 'Un nouveau lien de vérification a été envoyé à votre adresse email.'
    });
  } catch (error) {
    console.error('Resend verification email error:', error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'envoi de l'email",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Forgot Password - Demande de réinitialisation
export const forgotPassword = async (req, res) => {
  try {
    const email = sanitizeString(req.body.email).toLowerCase();

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Adresse email invalide'
      });
    }

    // Toujours répondre la même chose pour ne pas révéler si l'email existe
    const successMessage = 'Si un compte existe avec cette adresse, vous recevrez un email de réinitialisation.';

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.json({ success: true, message: successMessage });
    }

    // Générer un token de reset (64 chars hex)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 heure

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpiry: resetExpiry
      }
    });

    // Envoyer l'email
    const userForEmail = { firstName: user.firstName, email: user.email };
    sendPasswordResetEmail(userForEmail, resetToken).catch(err =>
      console.error('Password reset email error:', err)
    );

    res.json({ success: true, message: successMessage });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la demande de réinitialisation'
    });
  }
};

// Reset Password - Réinitialiser le mot de passe avec le token
export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token de réinitialisation manquant'
      });
    }

    if (!password || !isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message: 'Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre'
      });
    }

    // Trouver l'utilisateur avec ce token
    const user = await prisma.user.findUnique({
      where: { resetPasswordToken: token }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Lien de réinitialisation invalide ou expiré'
      });
    }

    // Vérifier l'expiration (>= pour inclure le moment exact d'expiration)
    if (user.resetPasswordExpiry && new Date() >= user.resetPasswordExpiry) {
      return res.status(400).json({
        success: false,
        message: 'Le lien de réinitialisation a expiré. Veuillez en demander un nouveau.'
      });
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(password, 12);

    // Mettre à jour le mot de passe et supprimer le token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpiry: null
      }
    });

    // Envoyer email de confirmation
    const userForEmail = { firstName: user.firstName, email: user.email };
    sendPasswordChangedEmail(userForEmail).catch(err =>
      console.error('Password changed email error:', err)
    );

    res.json({
      success: true,
      message: 'Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la réinitialisation du mot de passe'
    });
  }
};

// Get profile
export const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        onboardingCompleted: true,
        professionalStatus: true,
        activityType: true,
        monthlyIncome: true,
        savingsGoalMonthly: true,
        savingsGoalType: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Complete Onboarding
export const completeOnboarding = async (req, res) => {
  try {
    const userId = req.userId;
    const {
      // Étape 1 - Revenus & Situation Pro
      professionalStatus,
      activityType,
      monthlyIncome,
      otherIncome,
      // Étape 2 - Dépenses Fixes
      fixedExpenses,
      // Étape 3 - Objectifs d'Épargne
      savingsGoalMonthly,
      savingsGoalAnnual,
      savingsGoalType
    } = req.body;
    const parsedMonthlyIncome = Number(monthlyIncome);
    const parsedOtherIncome = Number(otherIncome || 0);
    const parsedSavingsGoalMonthly = Number(savingsGoalMonthly || 0);
    const normalizedProfessionalStatus = String(professionalStatus || '').trim().toLowerCase();
    const normalizedActivityType = String(activityType || '').trim().toLowerCase();
    const normalizedSavingsGoalType = savingsGoalType ? String(savingsGoalType).trim().toLowerCase() : null;

    // Validation des données obligatoires
    if (!ALLOWED_PROFESSIONAL_STATUSES.has(normalizedProfessionalStatus)
      || !Number.isFinite(parsedMonthlyIncome)
      || parsedMonthlyIncome < 0) {
      return res.status(400).json({
        success: false,
        message: 'Situation professionnelle et revenu mensuel valides sont requis'
      });
    }
    if (normalizedProfessionalStatus === 'independant' && !ALLOWED_ACTIVITY_TYPES.has(normalizedActivityType)) {
      return res.status(400).json({
        success: false,
        message: "Le type d'activité est requis pour le statut indépendant"
      });
    }
    if (!Number.isFinite(parsedOtherIncome) || parsedOtherIncome < 0) {
      return res.status(400).json({
        success: false,
        message: 'Le montant des autres revenus est invalide'
      });
    }
    if (!Number.isFinite(parsedSavingsGoalMonthly) || parsedSavingsGoalMonthly < 0) {
      return res.status(400).json({
        success: false,
        message: "L'objectif d'épargne mensuel est invalide"
      });
    }
    if (normalizedSavingsGoalType && !ALLOWED_SAVINGS_GOAL_TYPES.has(normalizedSavingsGoalType)) {
      return res.status(400).json({
        success: false,
        message: "Le type d'objectif d'épargne est invalide"
      });
    }

    const sanitizedFixedExpenses = Array.isArray(fixedExpenses)
      ? fixedExpenses
        .slice(0, 30)
        .map((expense) => ({
          name: sanitizeString(expense?.name),
          amount: Number(expense?.amount),
        }))
        .filter((expense) => expense.name && Number.isFinite(expense.amount) && expense.amount >= 0)
      : [];

    // Préparer les données du budget
    const now = new Date();
    const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const currentMonth = months[now.getMonth()];
    const currentYear = now.getFullYear();

    // Construire les données du budget pré-rempli
    const revenus = [
      { type: 'Salaire', prevu: parsedMonthlyIncome, reel: 0 }
    ];
    if (parsedOtherIncome > 0) {
      revenus.push({ type: 'Autres revenus', prevu: parsedOtherIncome, reel: 0 });
    }

    // Dépenses fixes
    const depensesFixes = [];
    if (sanitizedFixedExpenses.length > 0) {
      sanitizedFixedExpenses.forEach((expense) => {
        depensesFixes.push({
          facture: expense.name,
          prevu: expense.amount,
          reel: 0
        });
      });
    }
    // Ajouter une ligne par défaut si aucune dépense fixe
    if (depensesFixes.length === 0) {
      depensesFixes.push({ facture: 'Loyer', prevu: 0, reel: 0 });
    }

    // Dépenses variables par défaut
    const depensesVariables = [
      { achat: 'Courses', prevu: 0, reel: 0 },
      { achat: 'Loisirs', prevu: 0, reel: 0 },
      { achat: 'Shopping', prevu: 0, reel: 0 }
    ];

    // Épargne
    const epargne = [
      { type: 'Épargne mensuelle', prevu: parsedSavingsGoalMonthly, reel: 0 }
    ];

    const budgetData = {
      revenus,
      depensesFixes,
      depensesVariables,
      epargne
    };

    const updatedUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          onboardingCompleted: true,
          onboardingCompletedAt: new Date(),
          professionalStatus: normalizedProfessionalStatus,
          activityType: normalizedProfessionalStatus === 'independant' ? normalizedActivityType : null,
          monthlyIncome: parsedMonthlyIncome,
          savingsGoalMonthly: parsedSavingsGoalMonthly,
          savingsGoalType: normalizedSavingsGoalType
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          onboardingCompleted: true,
          professionalStatus: true,
          activityType: true,
          monthlyIncome: true,
          savingsGoalMonthly: true,
          savingsGoalType: true
        }
      });

      await tx.budget.upsert({
        where: {
          userId_portfolioId_month_year: {
            userId,
            portfolioId: 'personal',
            month: currentMonth,
            year: currentYear
          }
        },
        update: {
          data: budgetData
        },
        create: {
          userId,
          portfolioId: 'personal',
          month: currentMonth,
          year: currentYear,
          data: budgetData
        }
      });

      return user;
    });

    res.json({
      success: true,
      message: 'Onboarding complété avec succès !',
      data: {
        user: updatedUser,
        budget: budgetData
      }
    });
  } catch (error) {
    console.error('Complete onboarding error:', error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la complétion de l'onboarding",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Skip Onboarding (mark as not completed but allow access)
export const skipOnboarding = async (req, res) => {
  try {
    const userId = req.userId;

    // Marquer comme complété pour éviter la réapparition sur d'autres sessions/appareils
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        onboardingCompleted: true,
        onboardingCompletedAt: new Date()
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        onboardingCompleted: true
      }
    });

    res.json({
      success: true,
      message: 'Onboarding passé',
      data: { user }
    });
  } catch (error) {
    console.error('Skip onboarding error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Save quick onboarding profile after checkout success
export const saveFreelanceProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const legalStatus = String(req.body.legalStatus || '').trim().toLowerCase();
    const monthlyRevenue = Number(req.body.monthlyRevenue);
    const primaryGoal = String(req.body.primaryGoal || '').trim().toLowerCase();
    const businessStartDateRaw = req.body.businessStartDate;
    const urssafFrequency = String(req.body.urssafFrequency || 'monthly').trim().toLowerCase();
    const vatLiable = Boolean(req.body.vatLiable);
    const vatRegimeRaw = req.body.vatRegime ? String(req.body.vatRegime).trim().toLowerCase() : null;
    const incomeTaxWithholding = Boolean(req.body.incomeTaxWithholding);
    const previousCfeAmount = Number(req.body.previousCfeAmount ?? 1200);

    if (!ALLOWED_LEGAL_STATUSES.has(legalStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Statut juridique invalide'
      });
    }

    if (!Number.isFinite(monthlyRevenue) || monthlyRevenue < 0) {
      return res.status(400).json({
        success: false,
        message: 'CA mensuel invalide'
      });
    }

    if (!ALLOWED_PROFILE_GOALS.has(primaryGoal)) {
      return res.status(400).json({
        success: false,
        message: 'Objectif principal invalide'
      });
    }

    if (!ALLOWED_URSSAF_FREQUENCY.has(urssafFrequency)) {
      return res.status(400).json({
        success: false,
        message: 'Frequence URSSAF invalide'
      });
    }

    if (!Number.isFinite(previousCfeAmount) || previousCfeAmount < 0) {
      return res.status(400).json({
        success: false,
        message: 'Montant CFE invalide'
      });
    }

    if (vatLiable && (!vatRegimeRaw || !ALLOWED_VAT_REGIMES.has(vatRegimeRaw))) {
      return res.status(400).json({
        success: false,
        message: 'Regime TVA invalide'
      });
    }

    const businessStartDate = businessStartDateRaw ? new Date(businessStartDateRaw) : new Date();
    if (Number.isNaN(businessStartDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Date de creation invalide'
      });
    }

    const profile = await prisma.freelanceProfile.upsert({
      where: { userId },
      update: {
        legalStatus,
        monthlyRevenue,
        primaryGoal,
        businessStartDate,
        urssafFrequency,
        vatLiable,
        vatRegime: vatLiable ? vatRegimeRaw : null,
        incomeTaxWithholding,
        previousCfeAmount
      },
      create: {
        userId,
        legalStatus,
        monthlyRevenue,
        primaryGoal,
        businessStartDate,
        urssafFrequency,
        vatLiable,
        vatRegime: vatLiable ? vatRegimeRaw : null,
        incomeTaxWithholding,
        previousCfeAmount
      }
    });

    await regenerateChargeScheduleForUser({
      userId,
      profile,
      monthsAhead: 12,
    });

    res.json({
      success: true,
      message: 'Profil freelance enregistre',
      data: { profile }
    });
  } catch (error) {
    console.error('Save freelance profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la sauvegarde du profil freelance',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
