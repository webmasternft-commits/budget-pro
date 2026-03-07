import { describe, it, expect } from 'vitest';
import { getMascotAsset } from '../src/lib/mascot/registry';

describe('Mascot registry', () => {
  it('1) retourne le chemin exact quand présent', () => {
    const available = new Set(['/mascots/tiger/emotions/tiger-emotion-celebration.png']);
    const asset = getMascotAsset('strategist', 'celebrate', { availablePaths: available });
    expect(asset.src).toBe('/mascots/tiger/emotions/tiger-emotion-celebration.png');
  });

  it('2) fallback niveau proud si emotion absente', () => {
    const available = new Set(['/mascots/tiger/levels/tiger-level-5-sage.png']);
    const asset = getMascotAsset('sage', 'coffee', { availablePaths: available });
    expect(asset.src).toBe('/mascots/tiger/levels/tiger-level-5-sage.png');
  });

  it('3) fallback global si niveau complet absent', () => {
    const available = new Set(['/mascots/tiger/logo/logobudgetpro.png']);
    const asset = getMascotAsset('master', 'happy', { availablePaths: available });
    expect(asset.src).toBe('/mascots/tiger/logo/logobudgetpro.png');
  });

  it('4) niveau invalide -> fallback global sans crash', () => {
    const asset = getMascotAsset('unknown-level', 'proud');
    expect(asset.src).toBe('/mascots/tiger/logo/logobudgetpro.png');
  });

  it('5) émotion invalide -> fallback niveau puis global', () => {
    const available = new Set(['/mascots/tiger/logo/logobudgetpro.png']);
    const asset = getMascotAsset('sage', 'invalid-emotion', { availablePaths: available });
    expect(asset.src).toBe('/mascots/tiger/logo/logobudgetpro.png');
  });
});
