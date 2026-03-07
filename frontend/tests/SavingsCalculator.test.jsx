// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SavingsCalculator from '../src/components/tools/SavingsCalculator';

vi.mock('../src/lib/analytics', () => ({
  trackToolEvent: vi.fn(),
}));

describe('SavingsCalculator', () => {
  it('gère capacité 0 sans division par zéro', () => {
    render(<SavingsCalculator />);
    const inputs = screen.getAllByRole('spinbutton');
    fireEvent.change(inputs[2], { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: "Calculer mon plan d'épargne" }));
    expect(screen.getByText(/Temps estimé:/).textContent).toContain('Infini');
  });
});
