import nodemailer from 'nodemailer';

// HTML escape function to prevent XSS in email templates
const escapeHtml = (str) => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const parseBoolean = (value, fallback = false) => {
  if (typeof value !== 'string') return fallback;
  return value.toLowerCase() === 'true';
};

const SMTP_HOST = process.env.SMTP_HOST || 'smtp.hostinger.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_SECURE = parseBoolean(process.env.SMTP_SECURE, SMTP_PORT === 465);
const SMTP_REQUIRE_TLS = parseBoolean(process.env.SMTP_REQUIRE_TLS, SMTP_PORT === 587);
const SMTP_USER = process.env.SMTP_USER || 'contact@budgetpro.fr';
const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
const SMTP_FROM = process.env.SMTP_FROM || SMTP_USER || 'contact@budgetpro.fr';

const formatFrom = (senderName) => `"${senderName}" <${SMTP_FROM}>`;

// Configuration du transporteur SMTP
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_SECURE,
  requireTLS: SMTP_REQUIRE_TLS,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASSWORD
  },
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 10000
});

// Vérifier la connexion SMTP au démarrage
transporter.verify((error) => {
  if (error) {
    console.log('SMTP connection error:', error.message);
  } else {
    console.log(`SMTP server ready (${SMTP_HOST}:${SMTP_PORT}, secure=${SMTP_SECURE})`);
  }
});

// Retry wrapper: retries transient SMTP failures with exponential backoff
async function sendWithRetry(mailOptions, maxRetries = 2) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      const isTransient = error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT' || error.code === 'ESOCKET' || error.responseCode >= 400;
      if (attempt < maxRetries && isTransient) {
        const delay = 1000 * Math.pow(2, attempt);
        console.log(`[EMAIL] Retry ${attempt + 1}/${maxRetries} in ${delay}ms for ${mailOptions.to}: ${error.code || error.message}`);
        await new Promise(r => setTimeout(r, delay));
      } else {
        throw error;
      }
    }
  }
}

// Fire-and-forget wrapper for non-critical emails
export function sendEmailAsync(fn, ...args) {
  fn(...args).catch(err => console.error('[EMAIL-ASYNC] Failed:', err.message));
}

// Template de base pour les emails
const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BudgetPro</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f4f4f5; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .card { background: white; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { font-size: 28px; font-weight: bold; color: #667eea; }
    .logo i { margin-right: 8px; }
    .content { color: #374151; line-height: 1.6; }
    .content h1 { color: #111827; font-size: 24px; margin-bottom: 20px; }
    .content p { margin-bottom: 16px; }
    .btn { display: inline-block; padding: 14px 28px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
    .btn:hover { opacity: 0.9; }
    .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
    .footer a { color: #667eea; text-decoration: none; }
    .highlight { background: #f0f9ff; border-left: 4px solid #667eea; padding: 16px; border-radius: 0 8px 8px 0; margin: 20px 0; }
    .info-box { background: #fefce8; border: 1px solid #fef08a; padding: 16px; border-radius: 8px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <div class="logo">📊 BudgetPro</div>
      </div>
      <div class="content">
        ${content}
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} BudgetPro - Gérez votre budget intelligemment</p>
        <p><a href="https://budgetpro.fr">budgetpro.fr</a> | <a href="mailto:support@budgetpro.fr">support@budgetpro.fr</a></p>
      </div>
    </div>
  </div>
</body>
</html>
`;

// Email de vérification d'adresse email
export const sendVerificationEmail = async (user, verificationToken) => {
  const verifyUrl = `https://budgetpro.fr/verify-email?token=${verificationToken}`;
  const safeFirstName = escapeHtml(user.firstName);

  const content = `
    <h1>Confirmez votre adresse email 📧</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>Merci de vous être inscrit(e) sur BudgetPro ! Pour activer votre compte, veuillez confirmer votre adresse email.</p>
    
    <p style="text-align: center;">
      <a href="${verifyUrl}" class="btn">Confirmer mon email</a>
    </p>
    
    <div class="info-box">
      <strong>⏰ Important :</strong> Ce lien expire dans 24 heures. Si vous n'avez pas créé de compte sur BudgetPro, ignorez cet email.
    </div>
    
    <p>Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :</p>
    <p style="word-break: break-all; color: #667eea;">${verifyUrl}</p>
    
    <div class="highlight">
      <strong>Une fois votre email confirmé, vous pourrez :</strong><br>
      ✅ Accéder à votre tableau de bord<br>
      ✅ Créer et gérer vos budgets<br>
      ✅ Profiter de 7 jours d'essai gratuit
    </div>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '📧 Confirmez votre inscription BudgetPro',
      html: baseTemplate(content)
    });
    console.log('Verification email sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending verification email:', error.message);
    return false;
  }
};

// Email de bienvenue après inscription
export const sendWelcomeEmail = async (user) => {
  // Calculer la date de fin d'essai
  const trialEndDate = new Date();
  trialEndDate.setDate(trialEndDate.getDate() + 7);
  const formattedEndDate = trialEndDate.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const safeFirstName = escapeHtml(user.firstName);
  const safeEmail = escapeHtml(user.email);

  const content = `
    <h1>Bienvenue sur BudgetPro ! 🎉</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>Votre compte a été créé avec succès. Vous êtes maintenant prêt(e) à prendre le contrôle de vos finances !</p>
    
    <div class="highlight" style="background: #ecfdf5; border-color: #10b981;">
      <strong>🎁 Votre essai gratuit de 7 jours commence maintenant !</strong><br>
      Profitez de toutes les fonctionnalités jusqu'au <strong>${formattedEndDate}</strong>.
    </div>
    
    <div class="info-box">
      <strong>Votre compte :</strong><br>
      Email : ${safeEmail}<br>
      Statut : Essai gratuit (7 jours)
    </div>
    
    <p>Voici ce que vous pouvez faire dès maintenant :</p>
    <ul>
      <li>✅ Créer votre premier budget mensuel</li>
      <li>✅ Suivre vos revenus et dépenses</li>
      <li>✅ Visualiser vos données avec des graphiques</li>
      <li>✅ Exporter vos budgets en PDF</li>
    </ul>
    
    <p style="text-align: center;">
      <a href="https://budgetpro.fr/dashboard" class="btn">Accéder à mon Dashboard</a>
    </p>
    
    <div class="info-box">
      <strong>💡 Pour continuer après l'essai :</strong><br>
      Passez au plan Pro (9,90€/mois) ou Entreprise (19,90€/mois) pour garder l'accès à vos données et débloquer encore plus de fonctionnalités !
    </div>
    
    <p>Des questions ? N'hésitez pas à nous contacter à <a href="mailto:support@budgetpro.fr">support@budgetpro.fr</a></p>
    <p>À très vite sur BudgetPro !</p>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '🎉 Bienvenue sur BudgetPro !',
      html: baseTemplate(content)
    });
    console.log('Welcome email sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending welcome email:', error.message);
    return false;
  }
};

// Notification admin pour nouvel inscrit
export const sendNewUserNotification = async (user) => {
  const safeFirstName = escapeHtml(user.firstName);
  const safeLastName = escapeHtml(user.lastName);
  const safeEmail = escapeHtml(user.email);

  const content = `
    <h1>🆕 Nouvel utilisateur inscrit</h1>
    <p>Un nouvel utilisateur vient de s'inscrire sur BudgetPro :</p>

    <div class="highlight">
      <strong>Informations :</strong><br>
      Nom : ${safeFirstName} ${safeLastName}<br>
      Email : ${safeEmail}<br>
      Date : ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}
    </div>
    
    <p>Total d'utilisateurs actuel : vérifiez dans Supabase.</p>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro Notifications'),
      to: 'contact@budgetpro.fr',
      subject: `🆕 Nouvel inscrit : ${safeFirstName} ${safeLastName}`,
      html: baseTemplate(content)
    });
    console.log('Admin notification sent for new user:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending admin notification:', error.message);
    return false;
  }
};

// Email de réinitialisation de mot de passe
export const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `https://budgetpro.fr/reset-password?token=${resetToken}`;
  const safeFirstName = escapeHtml(user.firstName);

  const content = `
    <h1>Réinitialisation de mot de passe</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>Vous avez demandé la réinitialisation de votre mot de passe BudgetPro.</p>
    
    <p style="text-align: center;">
      <a href="${resetUrl}" class="btn">Réinitialiser mon mot de passe</a>
    </p>
    
    <div class="info-box">
      <strong>⚠️ Important :</strong> Ce lien expire dans 1 heure. Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
    </div>
    
    <p>Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :</p>
    <p style="word-break: break-all; color: #667eea;">${resetUrl}</p>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '🔐 Réinitialisation de votre mot de passe BudgetPro',
      html: baseTemplate(content)
    });
    console.log('Password reset email sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error.message);
    return false;
  }
};

// Email de confirmation de changement de mot de passe
export const sendPasswordChangedEmail = async (user) => {
  const safeFirstName = escapeHtml(user.firstName);

  const content = `
    <h1>Mot de passe modifié</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>Votre mot de passe BudgetPro a été modifié avec succès.</p>
    
    <div class="info-box">
      <strong>🔒 Sécurité :</strong> Si vous n'êtes pas à l'origine de cette modification, contactez-nous immédiatement à <a href="mailto:support@budgetpro.fr">support@budgetpro.fr</a>
    </div>
    
    <p>Date de modification : ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}</p>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '🔒 Mot de passe modifié - BudgetPro',
      html: baseTemplate(content)
    });
    console.log('Password changed email sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending password changed email:', error.message);
    return false;
  }
};

// Email de confirmation d'abonnement Pro
export const sendSubscriptionConfirmation = async (user, plan) => {
  const safeFirstName = escapeHtml(user.firstName);

  const content = `
    <h1>🎉 Bienvenue dans BudgetPro Pro !</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>Félicitations ! Votre abonnement BudgetPro Pro est maintenant actif.</p>
    
    <div class="highlight">
      <strong>Votre abonnement :</strong><br>
      Plan : Pro<br>
      Prix : ${plan === 'annual' ? '99€/an' : '9,90€/mois'}<br>
      Essai gratuit : 7 jours
    </div>
    
    <p>Vous avez maintenant accès à toutes les fonctionnalités Pro :</p>
    <ul>
      <li>✅ Budgets illimités</li>
      <li>✅ Score de santé financière</li>
      <li>✅ Objectifs d'épargne visuels</li>
      <li>✅ Conseils IA personnalisés</li>
      <li>✅ Alertes intelligentes</li>
      <li>✅ Import CSV bancaire</li>
      <li>✅ Et bien plus encore !</li>
    </ul>
    
    <p style="text-align: center;">
      <a href="https://budgetpro.fr/dashboard" class="btn">Découvrir les fonctionnalités Pro</a>
    </p>
    
    <p>Merci de votre confiance !</p>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '🎉 Votre abonnement BudgetPro Pro est actif !',
      html: baseTemplate(content)
    });
    console.log('Subscription confirmation sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending subscription confirmation:', error.message);
    return false;
  }
};

// ============================================
// EMAILS DE RAPPEL PÉRIODE D'ESSAI
// ============================================

// Email J-7 : 7 jours restants
export const sendTrialReminder7Days = async (user) => {
  const safeFirstName = escapeHtml(user.firstName);

  const content = `
    <h1>⏰ Plus que 7 jours d'essai gratuit !</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>Votre période d'essai BudgetPro se termine dans <strong>7 jours</strong>.</p>
    
    <div class="highlight">
      <strong>Ce que vous perdrez sans abonnement :</strong><br>
      ❌ Accès au dashboard et à vos budgets<br>
      ❌ Historique et statistiques<br>
      ❌ Graphiques et analyses
    </div>
    
    <p>Ne perdez pas vos données ! Passez au plan Pro ou Entreprise pour continuer à utiliser BudgetPro.</p>
    
    <p style="text-align: center;">
      <a href="https://budgetpro.fr/#pricing" class="btn" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
        Voir les offres Pro →
      </a>
    </p>
    
    <div class="info-box">
      <strong>🎁 Offre spéciale :</strong> -17% sur l'abonnement annuel !
    </div>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '⏰ Plus que 7 jours d\'essai - Passez au Pro !',
      html: baseTemplate(content)
    });
    console.log('Trial reminder (7 days) sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending trial reminder:', error.message);
    return false;
  }
};

// Email J-3 : 3 jours restants
export const sendTrialReminder3Days = async (user) => {
  const safeFirstName = escapeHtml(user.firstName);

  const content = `
    <h1>⚠️ Dernière ligne droite : 3 jours restants</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>Votre période d'essai expire dans <strong>3 jours</strong>. Après cette date, vous n'aurez plus accès à BudgetPro.</p>
    
    <div class="highlight" style="background: #fef3c7; border-color: #f59e0b;">
      <strong>⚠️ Attention :</strong><br>
      Sans abonnement, vous ne pourrez plus :<br>
      • Consulter vos budgets<br>
      • Accéder à votre historique<br>
      • Utiliser les graphiques et analyses
    </div>
    
    <p><strong>Ne laissez pas vos efforts de gestion budgétaire s'envoler !</strong></p>
    
    <p style="text-align: center;">
      <a href="https://budgetpro.fr/#pricing" class="btn" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
        Continuer avec Pro - 9,90€/mois
      </a>
    </p>
    
    <p style="text-align: center; font-size: 14px; color: #6b7280; margin-top: 10px;">
      ou <a href="https://budgetpro.fr/#pricing" style="color: #8b5cf6;">découvrir le plan Entreprise</a> pour les indépendants
    </p>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '⚠️ 3 jours restants - Ne perdez pas vos données !',
      html: baseTemplate(content)
    });
    console.log('Trial reminder (3 days) sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending trial reminder:', error.message);
    return false;
  }
};

// Email J-1 : Dernier jour
export const sendTrialReminderLastDay = async (user) => {
  const safeFirstName = escapeHtml(user.firstName);

  const content = `
    <h1>🚨 DERNIER JOUR D'ESSAI</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>C'est votre <strong>dernier jour</strong> pour profiter de BudgetPro !</p>
    
    <div class="highlight" style="background: #fee2e2; border-color: #ef4444;">
      <strong>🚨 Demain, votre accès sera bloqué</strong><br>
      Vos données seront conservées mais vous ne pourrez plus y accéder sans abonnement.
    </div>
    
    <p>En quelques clics, continuez à gérer vos finances sereinement :</p>
    
    <p style="text-align: center;">
      <a href="https://budgetpro.fr/#pricing" class="btn" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
        S'abonner maintenant - À partir de 9,90€/mois
      </a>
    </p>
    
    <div class="info-box">
      <strong>💡 Pourquoi passer Pro ?</strong><br>
      • Score de santé financière<br>
      • Conseils IA personnalisés<br>
      • Objectifs d'épargne visuels<br>
      • Support prioritaire<br>
      <strong>Et surtout : gardez accès à vos données !</strong>
    </div>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '🚨 DERNIER JOUR - Votre essai BudgetPro expire demain !',
      html: baseTemplate(content)
    });
    console.log('Trial reminder (last day) sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending trial reminder:', error.message);
    return false;
  }
};

// Email après expiration
export const sendTrialExpiredEmail = async (user) => {
  const safeFirstName = escapeHtml(user.firstName);

  const content = `
    <h1>😢 Votre essai a expiré</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>Votre période d'essai BudgetPro est terminée. Votre accès au dashboard est maintenant bloqué.</p>
    
    <div class="highlight">
      <strong>Bonne nouvelle :</strong> Vos données sont toujours là ! Elles vous attendent dès que vous souscrivez à un abonnement.
    </div>
    
    <p>Réactivez votre compte en quelques secondes :</p>
    
    <p style="text-align: center;">
      <a href="https://budgetpro.fr/#pricing" class="btn">
        Réactiver mon compte
      </a>
    </p>
    
    <p style="text-align: center; margin-top: 20px;">
      <strong>Plan Pro</strong> : 9,90€/mois | <strong>Plan Entreprise</strong> : 19,90€/mois
    </p>
    
    <p style="font-size: 14px; color: #6b7280;">
      Note : Vos données seront conservées pendant 30 jours. Après cette période, elles seront supprimées définitivement.
    </p>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '😢 Votre essai BudgetPro a expiré - Réactivez votre compte',
      html: baseTemplate(content)
    });
    console.log('Trial expired email sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending trial expired email:', error.message);
    return false;
  }
};

// Email d'échec de paiement
export const sendPaymentFailedEmail = async (user) => {
  const safeFirstName = escapeHtml(user.firstName);

  const content = `
    <h1>⚠️ Échec de paiement</h1>
    <p>Bonjour <strong>${safeFirstName}</strong>,</p>
    <p>Nous n'avons pas pu traiter votre dernier paiement pour votre abonnement BudgetPro.</p>
    
    <div class="highlight" style="background: #fef3c7; border-color: #f59e0b;">
      <strong>Que se passe-t-il ?</strong><br>
      Votre carte bancaire a été refusée. Cela peut arriver si :<br>
      • Votre carte a expiré<br>
      • Le solde est insuffisant<br>
      • Votre banque a bloqué le paiement
    </div>
    
    <p>Pour éviter la suspension de votre compte, veuillez mettre à jour vos informations de paiement :</p>
    
    <p style="text-align: center;">
      <a href="https://budgetpro.fr/dashboard" class="btn" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
        Mettre à jour mon moyen de paiement
      </a>
    </p>
    
    <div class="info-box">
      <strong>💡 Bon à savoir :</strong> Stripe réessaiera automatiquement dans quelques jours. Si le paiement échoue à nouveau, votre abonnement sera suspendu.
    </div>
    
    <p>Besoin d'aide ? Contactez-nous à <a href="mailto:support@budgetpro.fr">support@budgetpro.fr</a></p>
  `;

  try {
    await sendWithRetry({
      from: formatFrom('BudgetPro'),
      to: user.email,
      subject: '⚠️ Échec de paiement - Action requise',
      html: baseTemplate(content)
    });
    console.log('Payment failed email sent to:', user.email);
    return true;
  } catch (error) {
    console.error('Error sending payment failed email:', error.message);
    return false;
  }
};

export default {
  sendVerificationEmail,
  sendWelcomeEmail,
  sendNewUserNotification,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
  sendSubscriptionConfirmation,
  sendTrialReminder7Days,
  sendTrialReminder3Days,
  sendTrialReminderLastDay,
  sendTrialExpiredEmail,
  sendPaymentFailedEmail,
  sendEmailAsync
};
