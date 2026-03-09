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

  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';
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
