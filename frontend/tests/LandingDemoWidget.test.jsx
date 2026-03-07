// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LandingDemoWidget from '../src/components/LandingDemoWidget.jsx';
import demoService from '../src/services/demoService';

// Mock scrollIntoView globally
Element.prototype.scrollIntoView = vi.fn();

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('../src/services/demoService', () => ({
  default: {
    score: vi.fn(),
    share: vi.fn(),
  },
}));

vi.mock('../src/lib/analytics', () => ({
  trackToolEvent: vi.fn(),
  trackTestStarted: vi.fn(),
  trackTestCompleted: vi.fn(),
}));

vi.mock('../src/config/featureFlags', () => ({
  default: {
    SCORE_MODULE_ENABLED: true,
    SHARE_ENABLED: true,
    SHARE_DEMO_ENABLED: true,
  },
}));

const Wrapper = ({ children }) => (
  <MemoryRouter>{children}</MemoryRouter>
);

beforeEach(() => {
  mockNavigate.mockClear();
  demoService.score.mockClear();
  demoService.share.mockClear();
});

afterEach(() => {
  cleanup();
});

describe('LandingDemoWidget', () => {
  it('1) Remplir le formulaire avec des valeurs valides, cliquer Calculer -> Score affiche', async () => {
    demoService.score.mockResolvedValue({
      data: {
        score: { score_total: 58, level_name: 'Saver', level_number: 3, subscores: { cashflow: 18, savings: 14, debt: 20, stability: 6 } },
        gap: { potential_savings_per_month: 120, potential_savings_per_year: 1440, potential_score: 72, levers: [{ category: 'restaurants', suggested_cut_percent: 20 }] },
      },
    });

    render(<LandingDemoWidget />, { wrapper: Wrapper });

    fireEvent.click(screen.getByRole('button', { name: /Calculer mon score/i }));

    await waitFor(() => {
      expect(document.querySelector('.demo-card-score')?.textContent).toContain('58');
      expect(document.querySelector('.demo-card-score')?.textContent).toContain('/100');
    });
    expect(screen.getByText(/Epargnant|Saver/i)).toBeTruthy();
  });

  it('2) Cliquer Donnees d\'exemple -> Formulaire pre-rempli', () => {
    render(<LandingDemoWidget />, { wrapper: Wrapper });

    fireEvent.click(screen.getByRole('button', { name: /exemple/i }));

    const incomeInput = document.getElementById('demo-income');
    expect(incomeInput.value).toBe('2500');
  });

  it('3) Revenus = 0 -> Message d\'erreur inline, pas d\'appel API', () => {
    render(<LandingDemoWidget />, { wrapper: Wrapper });

    const incomeInput = document.getElementById('demo-income');
    fireEvent.change(incomeInput, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: /Calculer mon score/i }));

    expect(screen.getByText(/Entrez vos revenus/i)).toBeTruthy();
    expect(demoService.score).not.toHaveBeenCalled();
  });

  it('4) Valeurs negatives -> Rejet cote client', () => {
    render(<LandingDemoWidget />, { wrapper: Wrapper });

    const incomeInput = document.getElementById('demo-income');
    fireEvent.change(incomeInput, { target: { value: '-100' } });

    const form = document.querySelector('.demo-widget-form');
    fireEvent.submit(form);

    expect(screen.getByText(/positive/i)).toBeTruthy();
    expect(demoService.score).not.toHaveBeenCalled();
  });

  it('5) Valeurs > 1 000 000 -> Rejet cote client', () => {
    render(<LandingDemoWidget />, { wrapper: Wrapper });

    const incomeInput = document.getElementById('demo-income');
    fireEvent.change(incomeInput, { target: { value: '2000000' } });

    const form = document.querySelector('.demo-widget-form');
    fireEvent.submit(form);

    expect(screen.getByText(/maximale/i)).toBeTruthy();
    expect(demoService.score).not.toHaveBeenCalled();
  });

  it('6) Champs optionnels (dettes) vides -> Calcule avec defauts a 0', async () => {
    demoService.score.mockResolvedValue({
      data: {
        score: { score_total: 70, level_name: 'Strategist', level_number: 4, subscores: { cashflow: 20, savings: 18, debt: 25, stability: 7 } },
        gap: { potential_savings_per_month: 80, potential_savings_per_year: 960, potential_score: 78, levers: [] },
      },
    });

    render(<LandingDemoWidget />, { wrapper: Wrapper });

    // Le champ mensualite est derive automatiquement du total de dettes
    const debtTotalInput = document.getElementById('demo-debt-total');
    fireEvent.change(debtTotalInput, { target: { value: '' } });

    fireEvent.click(screen.getByRole('button', { name: /Calculer mon score/i }));

    await waitFor(() => {
      expect(demoService.score).toHaveBeenCalled();
    });

    const call = demoService.score.mock.calls[0][0];
    expect(call.debt_monthly_payment).toBe(0);
    expect(call.debt_total).toBe(0);
  });

  it('7) Mini-mission affichee basee sur sous-score le plus faible', async () => {
    demoService.score.mockResolvedValue({
      data: {
        score: { score_total: 55, level_name: 'Saver', level_number: 3, subscores: { cashflow: 20, savings: 5, debt: 20, stability: 10 } },
        gap: { potential_savings_per_month: 150, potential_savings_per_year: 1800, potential_score: 70, levers: [] },
      },
    });

    render(<LandingDemoWidget />, { wrapper: Wrapper });

    fireEvent.click(screen.getByRole('button', { name: /Calculer mon score/i }));

    await waitFor(() => {
      // savings is weakest (5), so savings mission should appear
      expect(screen.getByText(/Mettez 50 EUR/i)).toBeTruthy();
    });
  });

  it('8) Gate inscription - Clic Sauvegarder redirige vers signup', async () => {
    demoService.score.mockResolvedValue({
      data: {
        score: { score_total: 60, level_name: 'Saver', level_number: 3, subscores: { cashflow: 15, savings: 15, debt: 15, stability: 15 } },
        gap: { potential_savings_per_month: 100, potential_savings_per_year: 1200, potential_score: 70, levers: [] },
      },
    });

    render(<LandingDemoWidget source="landing" />, { wrapper: Wrapper });

    fireEvent.click(screen.getByRole('button', { name: /Calculer mon score/i }));

    await waitFor(() => {
      expect(document.querySelector('.demo-card-score')?.textContent).toContain('60');
      expect(document.querySelector('.demo-card-score')?.textContent).toContain('/100');
    });

    // There are multiple buttons with "sauvegarder", get the first one
    const saveButtons = screen.getAllByRole('button', { name: /sauvegarder/i });
    fireEvent.click(saveButtons[0]);

    expect(mockNavigate).toHaveBeenCalledWith('/signup?from=simulateur-budget&action=save');
  });
});
