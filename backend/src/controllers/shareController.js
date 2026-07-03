import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { generateShareToken, verifyShareToken } from '../lib/share/shareToken.js';

const demoShareSchema = z.object({
  score_total: z.number().min(0).max(100),
  level_name: z.string().min(1),
  level_number: z.number().int().min(1).max(6),
  potential_savings_monthly: z.number().min(0).max(1_000_000),
  potential_score: z.number().min(0).max(100),
  tiger_emotion: z.string().optional(),
});

const round10 = (value) => Math.round(Number(value || 0) / 10) * 10;

const defaultEmotion = (score) => (Number(score || 0) > 75 ? 'boss' : 'proud');
const escapeXml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const buildPayload = (input) => ({
  score_total: Number(input.score_total || 0),
  level_name: String(input.level_name || 'Saver'),
  level_number: Number(input.level_number || 3),
  potential_savings_monthly: round10(input.potential_savings_monthly || 0),
  potential_score: Number(input.potential_score || input.score_total || 0),
  tiger_emotion: input.tiger_emotion || defaultEmotion(input.score_total),
  created_at: Date.now(),
});

export const generateShare = async (req, res) => {
  try {
    const row = await prisma.financialScore.findFirst({
      where: { userId: req.userId },
      orderBy: { period: 'desc' },
    });
    if (!row) {
      return res.status(400).json({ error: "Score non disponible. Calculez d'abord votre score." });
    }
    const payload = buildPayload({
      score_total: row.scoreTotal,
      level_name: row.levelName,
      level_number: row.levelNumber,
      potential_savings_monthly: row.gapData?.potential_savings_per_month || 0,
      potential_score: row.gapData?.potential_score || row.scoreTotal,
      tiger_emotion: defaultEmotion(row.scoreTotal),
    });
    const token = generateShareToken(payload);
    return res.json({
      token,
      share_url: `https://budgetpro.fr/share/${token}`,
      payload,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Impossible de generer le token de partage', details: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

export const generateDemoShare = (req, res) => {
  const parsed = demoShareSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'Payload invalide', details: parsed.error.errors });
  }
  try {
    const payload = buildPayload(parsed.data);
    const token = generateShareToken(payload);
    return res.json({
      token,
      share_url: `https://budgetpro.fr/share/${token}`,
      payload,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Impossible de generer le token demo', details: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

export const resolveShare = (req, res) => {
  const payload = verifyShareToken(req.params.token);
  if (!payload) {
    return res.status(400).json({ error: 'Lien invalide ou expire.' });
  }
  return res.json({ payload });
};

export const renderOgShare = (req, res) => {
  const score = Number(req.query.score || 0);
  const level = escapeXml(String(req.query.level || 'Saver').slice(0, 48));
  const emotion = escapeXml(String(req.query.emotion || 'proud').slice(0, 48));
  const safeScore = Number.isFinite(score) ? Math.max(0, Math.min(100, score)) : 0;
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <text x="80" y="120" fill="#ffffff" font-size="52" font-family="Arial, sans-serif" font-weight="700">BudgetPro</text>
  <text x="80" y="220" fill="#e2e8f0" font-size="38" font-family="Arial, sans-serif">Score de sante financiere</text>
  <text x="80" y="340" fill="#ffffff" font-size="110" font-family="Arial, sans-serif" font-weight="800">${safeScore}/100</text>
  <text x="80" y="410" fill="#f8fafc" font-size="42" font-family="Arial, sans-serif">Niveau: ${level}</text>
  <text x="80" y="470" fill="#cbd5e1" font-size="30" font-family="Arial, sans-serif">Emotion Tigre: ${emotion}</text>
  <text x="80" y="560" fill="#93c5fd" font-size="34" font-family="Arial, sans-serif">Testez le votre sur budgetpro.fr</text>
</svg>`;
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.send(svg);
};

export default {
  generateShare,
  generateDemoShare,
  resolveShare,
  renderOgShare,
};
