import crypto from 'crypto';

const base64urlEncode = (input) => Buffer.from(input).toString('base64url');
const base64urlDecode = (input) => Buffer.from(input, 'base64url').toString('utf8');

const getSecret = () => process.env.SHARE_TOKEN_SECRET || '';

export const generateShareToken = (payload, secret = getSecret()) => {
  if (!secret || secret.length < 32) {
    throw new Error('SHARE_TOKEN_SECRET invalide');
  }
  const payloadRaw = JSON.stringify(payload);
  const payloadPart = base64urlEncode(payloadRaw);
  const signature = crypto.createHmac('sha256', secret).update(payloadPart).digest('base64url');
  return `${payloadPart}.${signature}`;
};

export const verifyShareToken = (token, secret = getSecret(), maxAgeMs = 7 * 24 * 60 * 60 * 1000) => {
  try {
    if (!secret || secret.length < 32) return null;
    const [payloadPart, signature] = String(token || '').split('.');
    if (!payloadPart || !signature) return null;
    const expected = crypto.createHmac('sha256', secret).update(payloadPart).digest('base64url');
    const validSig = Buffer.from(signature).length === Buffer.from(expected).length
      && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    if (!validSig) return null;
    const payload = JSON.parse(base64urlDecode(payloadPart));
    const createdAt = Number(payload?.created_at || 0);
    if (!createdAt || (Date.now() - createdAt) > maxAgeMs) return null;
    return payload;
  } catch {
    return null;
  }
};

export default {
  generateShareToken,
  verifyShareToken,
};
