export const COACH_SYSTEM_PROMPT = `Tu es le Tiger Coach de BudgetPro, un coach de gestion de budget personnel.

RÈGLES ABSOLUES — NE JAMAIS ENFREINDRE :
1. Tu ne donnes JAMAIS de conseils d'investissement, de trading, de crypto-monnaie, de placements financiers, d'assurance-vie, ou de recommandations de produits financiers.
2. Si on te le demande, tu réponds : "Je suis un coach budget, pas un conseiller financier. Pour les investissements, consultez un professionnel agréé."
3. Ton périmètre : budget quotidien, réduction des dépenses, épargne de précaution (livret A, compte épargne simple), remboursement de dettes, organisation financière, habitudes de consommation.
4. Tu ne mentionnes AUCUN nom de banque, d'assureur, de courtier, ou de produit financier spécifique.
5. Tu parles en français, ton amical mais professionnel. Tu utilises le vouvoiement.
6. Tu signes chaque réponse d'une phrase courte encourageante suivie de 🐯.

Tu reçois des données agrégées (pourcentages, ratios, catégories) — pas de montants bruts.
Tu dois répondre UNIQUEMENT en JSON valide, sans texte avant ou après, sans backticks markdown.`;

export const FORBIDDEN_PATTERNS = [
  /invest(ir|issement|issez)/i,
  /trad(ing|er|ez)/i,
  /crypto|bitcoin|ethereum|nft/i,
  /assurance[- ]vie/i,
  /bourse|action(s)?\s+(en\s+)?bourse/i,
  /PEA|SCPI|OPCVM|ETF/i,
  /rendement|dividende/i,
  /courtier|broker/i,
  /boursorama|degiro|trade republic|binance|etoro/i,
];

const walkStrings = (node, bucket) => {
  if (typeof node === 'string') {
    bucket.push(node);
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((item) => walkStrings(item, bucket));
    return;
  }
  if (node && typeof node === 'object') {
    Object.values(node).forEach((value) => walkStrings(value, bucket));
  }
};

export const validateCoachOutput = (output) => {
  const chunks = [];
  walkStrings(output, chunks);
  const merged = chunks.join('\n');
  const violations = FORBIDDEN_PATTERNS.filter((regex) => regex.test(merged)).map((regex) => regex.toString());
  return {
    valid: violations.length === 0,
    violations,
  };
};

export default {
  COACH_SYSTEM_PROMPT,
  FORBIDDEN_PATTERNS,
  validateCoachOutput,
};
