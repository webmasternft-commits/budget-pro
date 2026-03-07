import { describe, expect, it } from 'vitest';
import { getApiBody, unwrapApiPayload } from '../src/services/api';

describe('API response helpers', () => {
  it('retourne body depuis une reponse axios standard', () => {
    const response = { data: { success: true, data: { value: 42 } } };
    expect(getApiBody(response)).toEqual({ success: true, data: { value: 42 } });
  });

  it('unwrap payload quand body contient data', () => {
    const response = { data: { success: true, data: { posts: [] } } };
    expect(unwrapApiPayload(response)).toEqual({ posts: [] });
  });

  it('garde le body tel quel quand data enveloppe absente', () => {
    const response = { data: { posts: [{ id: '1' }] } };
    expect(unwrapApiPayload(response)).toEqual({ posts: [{ id: '1' }] });
  });

  it('supporte les payloads non objets', () => {
    const response = { data: 'ok' };
    expect(unwrapApiPayload(response)).toBe('ok');
  });

  it('retourne null sur entree vide', () => {
    expect(getApiBody(null)).toBeNull();
    expect(unwrapApiPayload(undefined)).toBeNull();
  });
});
