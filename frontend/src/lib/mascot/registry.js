const LEVELS = ['survivor', 'spender', 'saver', 'strategist', 'sage', 'master'];
const EMOTIONS = [
  'proud',
  'coach',
  'alert',
  'happy',
  'focused',
  'celebrate',
  'investor',
  'bill_paid',
  'tax_ouch',
  'coffee',
  'motivation',
  'boss',
];

const DEFAULT_SIZE = 512;
const DEFAULT_MASCOT_IMAGE = '/favicon.svg';
const LEVEL_IMAGE = {
  survivor: DEFAULT_MASCOT_IMAGE,
  spender: DEFAULT_MASCOT_IMAGE,
  saver: DEFAULT_MASCOT_IMAGE,
  strategist: DEFAULT_MASCOT_IMAGE,
  sage: DEFAULT_MASCOT_IMAGE,
  master: DEFAULT_MASCOT_IMAGE,
};

const EMOTION_IMAGE = {
  proud: DEFAULT_MASCOT_IMAGE,
  coach: DEFAULT_MASCOT_IMAGE,
  alert: DEFAULT_MASCOT_IMAGE,
  happy: DEFAULT_MASCOT_IMAGE,
  focused: DEFAULT_MASCOT_IMAGE,
  celebrate: DEFAULT_MASCOT_IMAGE,
  investor: DEFAULT_MASCOT_IMAGE,
  bill_paid: DEFAULT_MASCOT_IMAGE,
  tax_ouch: DEFAULT_MASCOT_IMAGE,
  coffee: DEFAULT_MASCOT_IMAGE,
  motivation: DEFAULT_MASCOT_IMAGE,
  boss: DEFAULT_MASCOT_IMAGE,
};

const LEVEL_ALT = {
  survivor: 'Tigre chétif, tient bon',
  spender: 'Tigre joueur, un peu imprudent',
  saver: 'Tigre attentif, commence à grandir',
  strategist: 'Tigre musclé, regard confiant',
  sage: 'Tigre majestueux, posture noble',
  master: 'Tigre royal, aura dorée',
};

const EMOTION_ALT = {
  proud: 'torse bombé, sourire fier',
  coach: 'avec lunettes et posture de coach',
  alert: 'inquiet avec panneau danger',
  happy: 'joyeux et dynamique',
  focused: 'concentré avec un graphique',
  celebrate: 'festif avec confettis',
  investor: 'pensif devant une courbe de croissance',
  bill_paid: 'soulagé avec check mark',
  tax_ouch: 'grimaçant face aux taxes',
  coffee: 'détendu avec une tasse de café',
  motivation: 'motivateur, poing levé',
  boss: 'dominant avec couronne',
};

const withAlt = (level, emotion, src, kind = 'emotion') => ({
  src,
  alt: kind === 'level'
    ? `Tigre ${LEVEL_ALT[level]}.`
    : `Tigre ${LEVEL_ALT[level]}, ${EMOTION_ALT[emotion]}.`,
  width: DEFAULT_SIZE,
  height: DEFAULT_SIZE,
});

const buildRegistry = () => LEVELS.reduce((registry, level) => {
  registry[level] = EMOTIONS.reduce((byEmotion, emotion) => {
    if (emotion === 'proud') {
      byEmotion[emotion] = withAlt(level, emotion, LEVEL_IMAGE[level], 'level');
      return byEmotion;
    }
    byEmotion[emotion] = withAlt(level, emotion, EMOTION_IMAGE[emotion]);
    return byEmotion;
  }, {});
  return registry;
}, {});

export const mascotRegistry = buildRegistry();
export const TIGER_LEVELS = LEVELS;
export const TIGER_EMOTIONS = EMOTIONS;
export const TIGER_DEFAULT = {
  src: DEFAULT_MASCOT_IMAGE,
  alt: 'Mascotte BudgetPro.',
  width: DEFAULT_SIZE,
  height: DEFAULT_SIZE,
};

const warnDev = (message) => {
  if (import.meta.env.DEV) {
    console.warn(`[TigerMascot] ${message}`);
  }
};

const normalizeLevel = (level) => {
  const normalized = String(level || '').trim().toLowerCase();
  return LEVELS.includes(normalized) ? normalized : null;
};

const normalizeEmotion = (emotion) => {
  const normalized = String(emotion || '').trim().toLowerCase();
  return EMOTIONS.includes(normalized) ? normalized : null;
};

export const scoreLevelToTigerLevel = (value) => {
  const normalized = normalizeLevel(value);
  if (normalized) return normalized;

  const map = {
    Survivor: 'survivor',
    Spender: 'spender',
    Saver: 'saver',
    Strategist: 'strategist',
    Sage: 'sage',
    Master: 'master',
  };
  return map[value] || 'survivor';
};

const resolveWithAvailability = (asset, availablePaths) => {
  if (!availablePaths) return asset;
  return availablePaths.has(asset.src) ? asset : null;
};

export const getMascotAsset = (level, emotion, options = {}) => {
  const availablePaths = options.availablePaths instanceof Set ? options.availablePaths : null;
  const safeLevel = normalizeLevel(level);
  const safeEmotion = normalizeEmotion(emotion);

  if (!safeLevel) {
    warnDev(`Niveau invalide "${level}", fallback global.`);
    return TIGER_DEFAULT;
  }

  if (safeEmotion && mascotRegistry[safeLevel]?.[safeEmotion]) {
    const exact = resolveWithAvailability(mascotRegistry[safeLevel][safeEmotion], availablePaths);
    if (exact) return exact;
    warnDev(`Asset manquant "${safeLevel}/${safeEmotion}", fallback proud.`);
  }

  if (!safeEmotion) {
    warnDev(`Emotion invalide "${emotion}" pour niveau "${safeLevel}", fallback proud.`);
  }

  if (mascotRegistry[safeLevel]?.proud) {
    const levelDefault = resolveWithAvailability(mascotRegistry[safeLevel].proud, availablePaths);
    if (levelDefault) return levelDefault;
  }

  warnDev(`Niveau "${safeLevel}" incomplet, fallback global.`);
  return TIGER_DEFAULT;
};

export default {
  mascotRegistry,
  getMascotAsset,
  scoreLevelToTigerLevel,
  TIGER_LEVELS,
  TIGER_EMOTIONS,
  TIGER_DEFAULT,
};
