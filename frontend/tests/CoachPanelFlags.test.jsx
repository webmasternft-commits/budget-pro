// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  cleanup();
});

describe('CoachPanel feature flags', () => {
  it('masque le Coach si COACH_ENABLED est false', async () => {
    vi.doMock('../src/config/featureFlags', () => ({
      default: {
        SCORE_MODULE_ENABLED: true,
        AI_COACH_ENABLED: false,
        COACH_ENABLED: false,
      },
    }));

    const { default: CoachPanel } = await import('../src/components/CoachPanel.jsx');
    const { container } = render(<CoachPanel />);

    expect(container.firstChild).toBeNull();
  });

  it('affiche le Coach si COACH_ENABLED est true', async () => {
    vi.doMock('../src/config/featureFlags', () => ({
      default: {
        SCORE_MODULE_ENABLED: true,
        AI_COACH_ENABLED: true,
        COACH_ENABLED: true,
      },
    }));

    const { default: CoachPanel } = await import('../src/components/CoachPanel.jsx');
    render(<CoachPanel />);

    expect(screen.getByText('Tiger Coach')).toBeTruthy();
  });
});
