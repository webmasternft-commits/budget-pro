// deno-lint-ignore-file no-explicit-any
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

type Reminder = {
  scheduleId: string;
  userId: string;
  email?: string;
  firstName?: string;
  type: string;
  label: string;
  amountEstimated: number;
  dueDate: string;
  daysRemaining: number;
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });

const sendEmailReminder = async (reminder: Reminder) => {
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const from = Deno.env.get('REMINDER_FROM_EMAIL') || 'BudgetPro <no-reply@budgetpro.fr>';
  if (!resendKey || !reminder.email) {
    return { sent: false, reason: 'missing_email_config' };
  }

  const subject = `[BudgetPro] Rappel ${reminder.daysRemaining === 3 ? 'urgent' : 'echeance'}: ${reminder.label}`;
  const html = `
    <p>Bonjour ${reminder.firstName || 'freelance'},</p>
    <p>Rappel automatique BudgetPro: il reste <strong>${reminder.daysRemaining} jours</strong> avant l'echeance <strong>${reminder.label}</strong>.</p>
    <p>Montant estime a provisionner: <strong>${Number(reminder.amountEstimated || 0).toFixed(2)} EUR</strong></p>
    <p>Date d'echeance: <strong>${new Date(reminder.dueDate).toISOString().slice(0, 10)}</strong></p>
    <p>Pensez a marquer cette charge comme payee dans votre dashboard.</p>
  `;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [reminder.email],
      subject,
      html,
    }),
  });

  return { sent: response.ok, status: response.status };
};

const sendPushReminder = async (reminder: Reminder) => {
  const pushWebhook = Deno.env.get('PUSH_WEBHOOK_URL');
  if (!pushWebhook) {
    return { sent: false, reason: 'missing_push_config' };
  }

  const response = await fetch(pushWebhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: reminder.userId,
      title: 'Rappel BudgetPro',
      body: `${reminder.label}: echeance dans ${reminder.daysRemaining} jours`,
      meta: {
        scheduleId: reminder.scheduleId,
        dueDate: reminder.dueDate,
        amountEstimated: reminder.amountEstimated,
      },
    }),
  });

  return { sent: response.ok, status: response.status };
};

serve(async (req) => {
  if (req.method !== 'POST') {
    return json(405, { success: false, message: 'Method not allowed' });
  }

  try {
    const payload = await req.json();
    const reminders = Array.isArray(payload?.reminders) ? payload.reminders as Reminder[] : [];
    if (reminders.length === 0) {
      return json(200, { success: true, sent: 0, results: [] });
    }

    const results = [];
    for (const reminder of reminders) {
      const [emailResult, pushResult] = await Promise.all([
        sendEmailReminder(reminder),
        sendPushReminder(reminder),
      ]);
      results.push({
        scheduleId: reminder.scheduleId,
        email: emailResult,
        push: pushResult,
      });
    }

    return json(200, {
      success: true,
      sent: reminders.length,
      results,
    });
  } catch (error) {
    return json(500, {
      success: false,
      message: 'charges-notifier failed',
      error: error instanceof Error ? error.message : 'unknown_error',
    });
  }
});
