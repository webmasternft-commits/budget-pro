// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import ResteAVivreCalculator from '../src/components/tools/ResteAVivreCalculator';

vi.mock('../src/lib/analytics', () => ({
  trackToolEvent: vi.fn(),
}));

describe('ResteAVivreCalculator', () => {
  afterEach(() => cleanup());

  it('affiche un reste à vivre négatif si charges > revenus', () => {
    render(<ResteAVivreCalculator />);
    const inputs = screen.getAllByRole('spinbutton');
    fireEvent.change(inputs[0], { target: { value: '1000' } });
    fireEvent.change(inputs[3], { target: { value: '2500' } });
    fireEvent.click(screen.getByRole('button', { name: 'Calculer mon reste à vivre' }));
    expect(screen.getByText(/Reste à vivre:/).textContent).toContain('-');
  });

  it('ajoute une charge custom', () => {
    render(<ResteAVivreCalculator />);
    fireEvent.click(screen.getByRole('button', { name: '+ Ajouter une charge' }));
    const labels = screen.getAllByText('Nom de la charge');
    expect(labels.length).toBeGreaterThan(4);
  });
});
