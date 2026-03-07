const STORAGE_KEY = 'budgetpro_upgrade_nudges_v1';
const GLOBAL_COOLDOWN_MS = 2 * 60 * 60 * 1000; // 2h
const TRIGGER_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24h

const readState = () => {
  if (typeof window === 'undefined') {
    return { lastShownAt: 0, triggers: {} };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { lastShownAt: 0, triggers: {} };
    const parsed = JSON.parse(raw);
    return {
      lastShownAt: Number(parsed?.lastShownAt || 0),
      triggers: parsed?.triggers && typeof parsed.triggers === 'object' ? parsed.triggers : {},
    };
  } catch {
    return { lastShownAt: 0, triggers: {} };
  }
};

const writeState = (state) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors silently.
  }
};

export const canShowUpgradeNudge = (trigger) => {
  const now = Date.now();
  const state = readState();
  const triggerKey = String(trigger || 'default');
  const triggerLastShown = Number(state.triggers?.[triggerKey] || 0);

  const globalOnCooldown = now - state.lastShownAt < GLOBAL_COOLDOWN_MS;
  const triggerOnCooldown = now - triggerLastShown < TRIGGER_COOLDOWN_MS;

  return !globalOnCooldown && !triggerOnCooldown;
};

export const markUpgradeNudgeShown = (trigger) => {
  const now = Date.now();
  const state = readState();
  const triggerKey = String(trigger || 'default');
  const nextState = {
    lastShownAt: now,
    triggers: {
      ...state.triggers,
      [triggerKey]: now,
    },
  };
  writeState(nextState);
};
