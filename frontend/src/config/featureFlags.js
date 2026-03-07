export const FEATURE_FLAGS = {
  SCORE_MODULE_ENABLED: String(import.meta.env.VITE_SCORE_MODULE_ENABLED || '').toLowerCase() === 'true',
  AI_COACH_ENABLED: String(import.meta.env.VITE_AI_COACH_ENABLED || '').toLowerCase() === 'true',
  SHARE_ENABLED: String(import.meta.env.VITE_SHARE_ENABLED || '').toLowerCase() === 'true',
  SEO_TOOLS_ENABLED: String(import.meta.env.VITE_SEO_TOOLS_ENABLED || '').toLowerCase() === 'true',
};

export default FEATURE_FLAGS;
