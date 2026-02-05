import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma.js';
import { sendWelcomeEmail, sendNewUserNotification } from '../lib/emailService.js';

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
        message: 'Format d\'email invalide'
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

    // Calculer la date de fin d'essai (14 jours)
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 14);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        trialEndsAt,
        trialEmailsSent: 0
      }
    });

    // Create default budget for current month
    const now = new Date();
    const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

    await prisma.budget.create({
      data: {
        userId: user.id,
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

    // Generate token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Envoyer les emails (en arrière-plan, ne bloque pas la réponse)
    const userForEmail = { firstName, lastName, email };
    sendWelcomeEmail(userForEmail).catch(err => console.error('Welcome email error:', err));
    sendNewUserNotification(userForEmail).catch(err => console.error('Admin notification error:', err));

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        }
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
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
        message: 'Format d\'email invalide'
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
          lastName: user.lastName
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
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
        createdAt: true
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
      error: error.message
    });
  }
};
