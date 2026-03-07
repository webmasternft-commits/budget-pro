import { describe, it, expect } from 'vitest';
import { resolveTigerEmotion } from '../src/lib/mascot/emotionResolver';

describe('Emotion resolver', () => {
  it('1) over budget prioritaire sur badge', () => {
    expect(resolveTigerEmotion({ is_over_budget: true, badge_earned: true })).toBe('alert');
  });

  it('2) mission completed -> celebrate', () => {
    expect(resolveTigerEmotion({ mission_completed: true })).toBe('celebrate');
  });

  it('3) page coach -> coach', () => {
    expect(resolveTigerEmotion({ current_page: 'coach' })).toBe('coach');
  });

  it('4) page analysis prioritaire sur savings_up', () => {
    expect(resolveTigerEmotion({ current_page: 'analysis', savings_up: true })).toBe('focused');
  });

  it('5) streak milestone -> boss', () => {
    expect(resolveTigerEmotion({ streak_milestone: true })).toBe('boss');
  });

  it('6) streak at risk prioritaire sur score positif', () => {
    expect(resolveTigerEmotion({ streak_at_risk: true, score_change: 5 })).toBe('motivation');
  });

  it('7) contexte vide -> proud', () => {
    expect(resolveTigerEmotion({})).toBe('proud');
  });

  it('8) demo seul -> happy', () => {
    expect(resolveTigerEmotion({ is_demo: true })).toBe('happy');
  });
});
