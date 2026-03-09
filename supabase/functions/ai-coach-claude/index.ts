import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { FALLBACK_SYSTEM_PROMPT } from './prompt.ts';

type Payload = {
  mode?: 'chat' | 'report';
  model?: string;
  systemPrompt?: string;
  userContext?: string;
  userMessage?: string;
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return json(405, { error: 'Method not allowed' });
  }

  const authHeader = req.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const expectedSecret = Deno.env.get('COACH_FUNCTION_SECRET') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!bearer || !expectedSecret || bearer !== expectedSecret) {
    return json(401, { error: 'Unauthorized' });
  }

  const anthropicApiKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!anthropicApiKey) {
    return json(500, { error: 'ANTHROPIC_API_KEY manquante' });
  }

  try {
    const body = (await req.json()) as Payload;
    const model = body.model || 'claude-sonnet-4-20250514';
    const mode = body.mode || 'chat';
    const systemPrompt = body.systemPrompt || FALLBACK_SYSTEM_PROMPT;
    const userContext = body.userContext || '{}';
    const userMessage = body.userMessage || 'Donne une analyse concise.';

    const prompt = mode === 'report'
      ? `${userContext}`
      : `Contexte utilisateur:\n${userContext}\n\nQuestion utilisateur:\n${userMessage}`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1800,
        temperature: 0.3,
        system: systemPrompt,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const details = await response.text();
      return json(502, { error: 'Anthropic error', details });
    }

    const data = await response.json();
    const text = data?.content?.[0]?.text || '';
    return json(200, {
      text,
      model: data?.model || model,
      usage: data?.usage || null,
      mode,
    });
  } catch (error) {
    return json(500, { error: 'Function error', details: String(error) });
  }
});
