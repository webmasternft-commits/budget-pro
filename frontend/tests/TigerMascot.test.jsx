// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, act } from '@testing-library/react';

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  cleanup();
});

describe('TigerMascot component', () => {
  it('1) render minimal level seul -> proud + taille md', async () => {
    vi.doMock('../src/config/featureFlags', () => ({
      default: { SCORE_MODULE_ENABLED: true },
    }));
    const { default: TigerMascot } = await import('../src/components/TigerMascot.jsx');
    render(<TigerMascot level="saver" />);

    const img = screen.getByRole('img');
    expect(img.getAttribute('src')).toContain('/mascots/tiger/levels/tiger-level-3-saver.png');
    expect(img.getAttribute('width')).toBe('96');
    expect(img.getAttribute('height')).toBe('96');
  });

  it('2) flag OFF -> render null', async () => {
    vi.doMock('../src/config/featureFlags', () => ({
      default: { SCORE_MODULE_ENABLED: false },
    }));
    const { default: TigerMascot } = await import('../src/components/TigerMascot.jsx');
    const { container } = render(<TigerMascot level="saver" />);
    expect(container.firstChild).toBeNull();
  });

  it('3) erreur image -> fallback default puis emoji', async () => {
    vi.doMock('../src/config/featureFlags', () => ({
      default: { SCORE_MODULE_ENABLED: true },
    }));
    const { default: TigerMascot } = await import('../src/components/TigerMascot.jsx');
    render(<TigerMascot level="sage" emotion="coach" />);

    let img = screen.getByRole('img');
    await act(async () => {
      fireEvent.error(img);
    });
    await waitFor(() => {
      img = screen.getByRole('img');
      expect(img.getAttribute('src')).toContain('/mascots/tiger/levels/tiger-level-5-sage.png');
    });

    await act(async () => {
      fireEvent.error(img);
    });
    await waitFor(() => {
      img = screen.getByRole('img');
      expect(img.getAttribute('src')).toContain('/mascots/tiger/logo/logobudgetpro.png');
    });

    await act(async () => {
      fireEvent.error(img);
    });
    await waitFor(() => {
      expect(screen.getByLabelText('Tigre')).toBeTruthy();
    });
  });

  it('4) size sm -> 48x48 sans layout shift', async () => {
    vi.doMock('../src/config/featureFlags', () => ({
      default: { SCORE_MODULE_ENABLED: true },
    }));
    const { default: TigerMascot } = await import('../src/components/TigerMascot.jsx');
    const { container } = render(<TigerMascot level="saver" size="sm" />);
    const wrapper = container.querySelector('.tiger-mascot');
    expect(wrapper.style.width).toBe('48px');
    expect(wrapper.style.height).toBe('48px');
  });
});
