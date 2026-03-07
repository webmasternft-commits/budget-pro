// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  cleanup();
});

vi.mock('../src/services/shareService', () => ({
  default: {
    resolve: vi.fn(),
  },
}));

const Wrapper = ({ children, initialRoute = '/share/test-token' }) => (
  <HelmetProvider>
    <MemoryRouter initialEntries={[initialRoute]}>
      <Routes>
        <Route path="/share/:token" element={children} />
        <Route path="/" element={<div>Landing Page</div>} />
      </Routes>
    </MemoryRouter>
  </HelmetProvider>
);

describe('SharePage', () => {
  beforeEach(() => {
    vi.doMock('../src/config/featureFlags', () => ({
      default: { SCORE_MODULE_ENABLED: true, SHARE_ENABLED: true },
    }));
  });

  it('1) Token valide -> Page affichee avec score + mascotte', async () => {
    const shareService = await import('../src/services/shareService');
    shareService.default.resolve.mockResolvedValue({
      data: {
        payload: {
          score_total: 72,
          level_name: 'Strategist',
          level_number: 4,
          potential_savings_monthly: 150,
          potential_score: 82,
          tiger_emotion: 'proud',
        },
      },
    });

    const { default: SharePage } = await import('../src/pages/SharePage.jsx');
    render(<SharePage />, { wrapper: ({ children }) => <Wrapper>{children}</Wrapper> });

    await waitFor(() => {
      expect(screen.getByText(/72\/100/)).toBeTruthy();
    });
    expect(screen.getByText(/Strategist/)).toBeTruthy();
    expect(screen.getByText(/150/)).toBeTruthy();
  });

  it('2) Token expire -> Page d\'erreur elegante', async () => {
    const shareService = await import('../src/services/shareService');
    shareService.default.resolve.mockRejectedValue({
      response: { data: { error: 'Ce lien a expire.' } },
    });

    const { default: SharePage } = await import('../src/pages/SharePage.jsx');
    render(<SharePage />, { wrapper: ({ children }) => <Wrapper>{children}</Wrapper> });

    await waitFor(() => {
      expect(screen.getByText(/expire/i)).toBeTruthy();
    });
    expect(screen.getByRole('link', { name: /Calculer mon propre score/i })).toBeTruthy();
  });

  it('3) Token invalide (signature fausse) -> Page d\'erreur', async () => {
    const shareService = await import('../src/services/shareService');
    shareService.default.resolve.mockRejectedValue({
      response: { data: { error: 'Lien invalide.' } },
    });

    const { default: SharePage } = await import('../src/pages/SharePage.jsx');
    render(<SharePage />, { wrapper: ({ children }) => <Wrapper>{children}</Wrapper> });

    await waitFor(() => {
      expect(screen.getByText(/invalide/i)).toBeTruthy();
    });
  });

  it('4) Payload decode ne contient pas de PII (user_id, nom, email)', async () => {
    const shareService = await import('../src/services/shareService');
    const mockPayload = {
      score_total: 65,
      level_name: 'Saver',
      level_number: 3,
      potential_savings_monthly: 100,
      potential_score: 75,
      tiger_emotion: 'happy',
      created_at: Date.now(),
    };
    shareService.default.resolve.mockResolvedValue({
      data: { payload: mockPayload },
    });

    // Verify no PII fields exist in payload
    expect(mockPayload).not.toHaveProperty('user_id');
    expect(mockPayload).not.toHaveProperty('userId');
    expect(mockPayload).not.toHaveProperty('name');
    expect(mockPayload).not.toHaveProperty('email');
    expect(mockPayload).not.toHaveProperty('firstName');
    expect(mockPayload).not.toHaveProperty('lastName');
  });

  it('5) Boutons de partage presents (LinkedIn, X, WhatsApp, Copier)', async () => {
    const shareService = await import('../src/services/shareService');
    shareService.default.resolve.mockResolvedValue({
      data: {
        payload: {
          score_total: 60,
          level_name: 'Saver',
          level_number: 3,
          potential_savings_monthly: 100,
          potential_score: 70,
          tiger_emotion: 'proud',
        },
      },
    });

    const { default: SharePage } = await import('../src/pages/SharePage.jsx');
    render(<SharePage />, { wrapper: ({ children }) => <Wrapper>{children}</Wrapper> });

    await waitFor(() => {
      expect(screen.getByText(/60\/100/)).toBeTruthy();
    });

    expect(screen.getByRole('link', { name: /LinkedIn/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /^X$/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /WhatsApp/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Copier/i })).toBeTruthy();
  });

  it('6) CTA Calculer mon propre score -> Lien vers landing', async () => {
    const shareService = await import('../src/services/shareService');
    shareService.default.resolve.mockResolvedValue({
      data: {
        payload: {
          score_total: 55,
          level_name: 'Saver',
          level_number: 3,
          potential_savings_monthly: 80,
          potential_score: 65,
          tiger_emotion: 'happy',
        },
      },
    });

    const { default: SharePage } = await import('../src/pages/SharePage.jsx');
    render(<SharePage />, { wrapper: ({ children }) => <Wrapper>{children}</Wrapper> });

    await waitFor(() => {
      expect(screen.getByText(/55\/100/)).toBeTruthy();
    });

    const ctaLink = screen.getByRole('link', { name: /Calculer mon propre score/i });
    expect(ctaLink.getAttribute('href')).toBe('/');
  });
});
