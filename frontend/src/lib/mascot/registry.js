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
const BASE_PATH = '/mascots/tiger';
const LEVEL_IMAGE = {
  survivor: `${BASE_PATH}/levels/tiger-level-1-survivor.png`,
  spender: `${BASE_PATH}/levels/tiger-level-2-spender.png`,
  saver: `${BASE_PATH}/levels/tiger-level-3-saver.png`,
  strategist: `${BASE_PATH}/levels/tiger-level-4-strategist.png`,
  sage: `${BASE_PATH}/levels/tiger-level-5-sage.png`,
  master: `${BASE_PATH}/levels/tiger-level-6-master.png`,
};

const EMOTION_IMAGE = {
  proud: `${BASE_PATH}/emotions/tiger-emotion-proud.png`,
  coach: `${BASE_PATH}/emotions/tiger-emotion-coach.png`,
  alert: `${BASE_PATH}/emotions/tiger-emotion-alert.png`,
  happy: `${BASE_PATH}/emotions/tiger-emotion-happy.png`,
  focused: `${BASE_PATH}/emotions/tiger-emotion-thinking.png`,
  celebrate: `${BASE_PATH}/emotions/tiger-emotion-celebration.png`,
  investor: `${BASE_PATH}/emotions/tiger-emotion-thinking.png`,
  bill_paid: `${BASE_PATH}/emotions/tiger-emotion-factures.png`,
  tax_ouch: `${BASE_PATH}/emotions/tiger-emotion-taxes.png`,
  coffee: `${BASE_PATH}/emotions/tiger-emotion-chill.png`,
  motivation: `${BASE_PATH}/emotions/tiger-emotion-attention.png`,
  boss: `${BASE_PATH}/emotions/tiger-emotion-surprised.png`,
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
  src: `${BASE_PATH}/logo/logobudgetpro.png`,
  alt: 'Tigre mascotte par défaut.',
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
