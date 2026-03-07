import { getMascotAsset, scoreLevelToTigerLevel } from './registry';

export const getTigerShareCardAsset = (levelName = 'Saver') => {
  const level = scoreLevelToTigerLevel(levelName);
  return getMascotAsset(level, 'proud');
};

export default {
  getTigerShareCardAsset,
};
