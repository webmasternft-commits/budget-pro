// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import ToolPage from '../src/components/tools/ToolPage';

vi.mock('../src/components/TigerMascot', () => ({
  default: () => <div data-testid="tiger" />,
}));

vi.mock('../src/lib/analytics', () => ({
  trackToolEvent: vi.fn(),
}));

const StubWidget = () => <div>Widget Actif</div>;

describe('ToolPage', () => {
  it('garde le contenu éditorial visible si feature flag OFF', () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <ToolPage
            slug="x"
            title="Titre outil"
            metaTitle="Meta title"
            metaDescription="Meta desc"
            canonical="https://budgetpro.fr/outils/x"
            ogImage="https://budgetpro.fr/og/x.png"
            heroSubtitle="Sous-titre"
            editorialTop={<p>Top éditorial</p>}
            editorialBottom={<p>Bottom éditorial</p>}
            faqItems={[{ question: 'Q1', answer: 'R1' }, { question: 'Q2', answer: 'R2' }, { question: 'Q3', answer: 'R3' }, { question: 'Q4', answer: 'R4' }, { question: 'Q5', answer: 'R5' }]}
            relatedTools={[{ href: '/outils/a', title: 'A', description: 'Desc A' }, { href: '/outils/b', title: 'B', description: 'Desc B' }]}
            widgetComponent={StubWidget}
            widgetTitle="Widget"
            toolEventName="tool_x"
            featureEnabled={false}
          />
        </MemoryRouter>
      </HelmetProvider>,
    );

    expect(screen.getByText('Top éditorial')).toBeTruthy();
    expect(screen.getByText('Bottom éditorial')).toBeTruthy();
    expect(screen.getByText('Le simulateur est temporairement indisponible.')).toBeTruthy();
  });
});
