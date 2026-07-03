import crypto from 'crypto';
import prisma from '../lib/prisma.js';
import { isCronRequestAuthorized } from '../lib/cronAuth.js';

// S'inscrire à la newsletter
export const subscribe = async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const firstName = (req.body.firstName || '').trim().slice(0, 100);
    const source = (req.body.source || 'blog').slice(0, 50);

    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Adresse email invalide'
      });
    }

    // Vérifier si déjà inscrit
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email }
    });

    if (existing) {
      return res.json({
        success: true,
        message: 'Vous êtes déjà inscrit(e) à notre newsletter !'
      });
    }

    // Générer les tokens
    const confirmToken = crypto.randomBytes(32).toString('hex');
    const unsubscribeToken = crypto.randomBytes(32).toString('hex');

    // Créer l'inscription
    await prisma.newsletterSubscriber.create({
      data: {
        email,
        firstName: firstName || null,
        source,
        confirmed: true, // Auto-confirmé (pas de double opt-in pour simplifier)
        confirmToken,
        unsubscribeToken
      }
    });

    res.status(201).json({
      success: true,
      message: 'Inscription réussie ! Vous recevrez nos meilleurs conseils budget.'
    });
  } catch (error) {
    console.error('Newsletter subscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'inscription',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Se désinscrire
export const unsubscribe = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token manquant'
      });
    }

    const subscriber = await prisma.newsletterSubscriber.findUnique({
      where: { unsubscribeToken: token }
    });

    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Lien de désinscription invalide'
      });
    }

    await prisma.newsletterSubscriber.delete({
      where: { id: subscriber.id }
    });

    res.json({
      success: true,
      message: 'Vous avez été désinscrit(e) de la newsletter.'
    });
  } catch (error) {
    console.error('Newsletter unsubscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la désinscription'
    });
  }
};

// Astuce du Jour - Newsletter quotidienne (CRON)
export const sendDailyTip = async (req, res) => {
  try {
    if (!isCronRequestAuthorized(req)) {
      return res.status(401).json({ success: false, message: 'Non autorisé' });
    }

    // Récupérer les inscrits confirmés
    const subscribers = await prisma.newsletterSubscriber.findMany({
      where: { confirmed: true },
      select: { email: true, firstName: true, unsubscribeToken: true }
    });

    if (subscribers.length === 0) {
      return res.json({ success: true, message: 'Aucun abonné actif', sent: 0 });
    }

    // Astuces budget quotidiennes
    const tips = [
      { title: "La règle 50/30/20", content: "Divisez vos revenus : 50% besoins essentiels, 30% plaisirs, 20% épargne. Simple et efficace pour commencer à budgétiser." },
      { title: "L'astuce du café", content: "Un café à 4€/jour = 1 460€/an. Identifiez vos petites dépenses récurrentes pour trouver des économies invisibles." },
      { title: "Le défi des 30 jours", content: "Avant tout achat non essentiel de plus de 50€, attendez 30 jours. 80% du temps, l'envie passe." },
      { title: "Le fonds d'urgence", content: "Visez 3 à 6 mois de dépenses en épargne de précaution. Commencez par 500€, puis augmentez progressivement." },
      { title: "La méthode des enveloppes", content: "Dédiez un montant fixe à chaque catégorie (courses, loisirs, transport). Quand l'enveloppe est vide, c'est fini pour le mois." },
      { title: "Négociez vos abonnements", content: "Appelez vos fournisseurs (internet, téléphone, assurance) et demandez un geste. Économie moyenne : 15-30% par an." },
      { title: "La règle des 24h", content: "Pour tout achat impulsif, laissez passer 24h. Cette simple habitude peut vous faire économiser des centaines d'euros par mois." }
    ];

    // Sélectionner l'astuce du jour (basé sur le jour de l'année)
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const todayTip = tips[dayOfYear % tips.length];

    // Log pour le suivi (l'envoi réel nécessiterait un service email comme SendGrid/Resend)
    console.log(`[Daily Tip] Envoi "${todayTip.title}" à ${subscribers.length} abonnés`);

    res.json({
      success: true,
      message: `Astuce "${todayTip.title}" prête pour ${subscribers.length} abonnés`,
      data: { tip: todayTip, subscriberCount: subscribers.length }
    });
  } catch (error) {
    console.error('Daily tip error:', error);
    res.status(500).json({ success: false, error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

// Stats newsletter (admin)
export const getStats = async (req, res) => {
  try {
    if (!isCronRequestAuthorized(req)) {
      return res.status(401).json({ success: false, message: 'Non autorisé' });
    }

    const total = await prisma.newsletterSubscriber.count();
    const confirmed = await prisma.newsletterSubscriber.count({ where: { confirmed: true } });

    const bySource = await prisma.newsletterSubscriber.groupBy({
      by: ['source'],
      _count: { id: true }
    });

    res.json({
      success: true,
      data: {
        total,
        confirmed,
        bySource: bySource.map(s => ({ source: s.source, count: s._count.id }))
      }
    });
  } catch (error) {
    console.error('Newsletter stats error:', error);
    res.status(500).json({ success: false, error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};
