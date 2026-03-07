import scoreService from './scoreService';
import { gamificationService } from './gamificationService';
import { streakService } from './streakService';
import coachService from './coachService';

export const runDemoOnboarding = async () => {
  const tasks = [
    () => scoreService.recompute(),
    () => gamificationService.generateMissions(),
    () => streakService.markDaily(),
    () => coachService.generate(),
  ];
  for (const task of tasks) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await task();
    } catch {
      // best-effort onboarding
    }
  }
};

export default {
  runDemoOnboarding,
};
