const resolveNotifierUrl = () => {
  if (process.env.SUPABASE_CHARGES_NOTIFIER_URL) return process.env.SUPABASE_CHARGES_NOTIFIER_URL;
  if (process.env.SUPABASE_FUNCTIONS_BASE_URL) {
    return `${process.env.SUPABASE_FUNCTIONS_BASE_URL.replace(/\/$/, '')}/charges-notifier`;
  }
  return null;
};

export const sendChargeReminderBatch = async (reminders = []) => {
  const notifierUrl = resolveNotifierUrl();
  if (!notifierUrl || reminders.length === 0) {
    return { success: true, sent: 0, skipped: reminders.length };
  }

  // Secret partagé dédié : ne jamais transmettre la clé service-role comme jeton applicatif
  const secret = process.env.NOTIFIER_FUNCTION_SECRET || '';
  if (!secret) {
    console.warn('[charges-notifier] NOTIFIER_FUNCTION_SECRET non configuré, envoi ignoré.');
    return { success: false, sent: 0, skipped: reminders.length };
  }
  const response = await fetch(notifierUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secret}`,
    },
    body: JSON.stringify({
      reminders,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`charges-notifier error (${response.status}): ${text}`);
  }

  const payload = await response.json();
  return payload;
};
