import { COACH_SYSTEM_PROMPT } from './policy.js';

const pct = (value) => `${Math.round(Number(value || 0) * 100)}%`;

const formatTopCategories = (items = []) => items.length
  ? items.map((item) => `- ${item.category}: ${item.percent_of_total}%`).join('\n')
  : '- Aucune categorie disponible';

const formatLevers = (levers = []) => levers.length
  ? levers.map((item) => `- ${item.category}: -${item.suggested_cut_percent}% (${item.confidence})`).join('\n')
  : '- Aucun levier principal detecte';

const buildUserPrompt = (input) => `Voici le profil budget de l'utilisateur pour ${input.month} :

SCORE : ${input.score_total}/100 — Niveau ${input.level_name} (${input.level_number}/6)
- Cashflow : ${input.subscores.cashflow}/25 (taux d'épargne : ${pct(input.cashflow_rate)})
- Épargne : ${input.subscores.savings}/25 (${input.savings_months} mois de réserve)
- Dette : ${input.subscores.debt}/25 (ratio : ${pct(input.debt_ratio)} du revenu)
- Stabilité : ${input.subscores.stability}/25 (variation : ${input.stability_variation == null ? 'n/a' : `${Math.round(input.stability_variation * 100)}%`})

TOP DÉPENSES (% du total) :
${formatTopCategories(input.top_categories_percent)}

FINANCIAL GAP :
- Économies potentielles : ~${input.potential_savings_monthly_rounded}EUR/mois
- Score potentiel : ${input.potential_score}/100
- Leviers :
${formatLevers(input.top_levers)}

PROGRESSION :
- Prochain niveau : ${input.next_level_name}, il manque ${input.points_to_next_level} points
- Streak daily : ${input.streak_daily} jours / Weekly : ${input.streak_weekly} semaines
- Missions cette semaine : ${input.missions_completed_this_week}/${input.missions_total_this_week}
${input.is_first_report ? "\nC'est le premier rapport de cet utilisateur. Sois accueillant et pedagogue." : ''}

Génère un rapport de coaching complet au format JSON strict demandé, RIEN d'autre que du JSON valide.`;

export const callCoachLLM = async (input, config) => {
  const userPrompt = buildUserPrompt(input);
  const functionUrl = process.env.SUPABASE_AI_COACH_URL;
  // Secret partagé dédié : ne jamais transmettre la clé service-role comme jeton applicatif
  const functionSecret = process.env.COACH_FUNCTION_SECRET;

  if (functionUrl && functionSecret) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.timeout_ms || 15000);
    const response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${functionSecret}`,
      },
      body: JSON.stringify({
        mode: 'report',
        model: config.model || 'claude-sonnet-5',
        systemPrompt: COACH_SYSTEM_PROMPT,
        userContext: userPrompt,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) throw new Error(`LLM supabase function error: ${response.status}`);
    const data = await response.json();
    return {
      raw: data?.text || '',
      model: data?.model || config.model || null,
      tokens: Number(data?.usage?.input_tokens || 0) + Number(data?.usage?.output_tokens || 0),
    };
  }

  const provider = config.provider || 'openai';
  if (!config.apiKey) throw new Error('COACH_LLM_API_KEY manquante');

  if (provider === 'anthropic') {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.timeout_ms || 15000);
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        // claude-sonnet-5 rejette les paramètres d'échantillonnage non-défaut (temperature)
        model: config.model || 'claude-sonnet-5',
        max_tokens: config.max_tokens || 2000,
        system: COACH_SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) throw new Error(`LLM anthropic error: ${response.status}`);
    const data = await response.json();
    const text = data?.content?.[0]?.text || '';
    return {
      raw: text,
      model: data?.model || config.model || null,
      tokens: Number(data?.usage?.input_tokens || 0) + Number(data?.usage?.output_tokens || 0),
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeout_ms || 15000);
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model || 'gpt-4o-mini',
      temperature: config.temperature ?? 0.3,
      max_tokens: config.max_tokens || 2000,
      messages: [
        { role: 'system', content: COACH_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    }),
    signal: controller.signal,
  });
  clearTimeout(timeout);
  if (!response.ok) throw new Error(`LLM openai error: ${response.status}`);
  const data = await response.json();
  return {
    raw: data?.choices?.[0]?.message?.content || '',
    model: data?.model || config.model || null,
    tokens: Number(data?.usage?.total_tokens || 0),
  };
};

export const callCoachChatLLM = async ({ systemPrompt, userContext, message, model = 'claude-sonnet-5' }) => {
  const functionUrl = process.env.SUPABASE_AI_COACH_URL;
  const functionSecret = process.env.COACH_FUNCTION_SECRET;
  if (!functionUrl || !functionSecret) {
    throw new Error('SUPABASE_AI_COACH_URL ou COACH_FUNCTION_SECRET manquant');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  const response = await fetch(functionUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${functionSecret}`,
    },
    body: JSON.stringify({
      mode: 'chat',
      model,
      systemPrompt,
      userContext,
      userMessage: message,
    }),
    signal: controller.signal,
  });
  clearTimeout(timeout);
  if (!response.ok) throw new Error(`Chat supabase function error: ${response.status}`);
  const data = await response.json();
  return data?.text || '';
};

export default {
  callCoachLLM,
  callCoachChatLLM,
};
