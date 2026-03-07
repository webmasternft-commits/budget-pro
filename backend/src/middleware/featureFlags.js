export const isFeatureEnabled = (flagName) => String(process.env[flagName] || '').toLowerCase() === 'true';

export const requireFeatureFlag = (flagName) => (req, res, next) => {
  if (!isFeatureEnabled(flagName)) {
    return res.status(404).json({ error: 'Not found' });
  }
  return next();
};

export const requireAllFeatureFlags = (...flagNames) => (req, res, next) => {
  const allEnabled = flagNames.every((flagName) => isFeatureEnabled(flagName));
  if (!allEnabled) {
    return res.status(404).json({ error: 'Not found' });
  }
  return next();
};

export default {
  isFeatureEnabled,
  requireFeatureFlag,
  requireAllFeatureFlags,
};
