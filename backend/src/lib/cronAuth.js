import crypto from 'crypto';

/**
 * Vérifie le secret cron d'une requête.
 * - Secret accepté uniquement via en-têtes (x-cron-secret ou Authorization: Bearer),
 *   jamais en query string pour éviter les fuites dans les logs.
 * - Refuse si CRON_SECRET n'est pas configuré côté serveur (fail closed).
 * - Comparaison à temps constant.
 */
export const isCronRequestAuthorized = (req) => {
  const headerSecret = req.headers['x-cron-secret'];
  const authHeader = req.headers.authorization;
  const bearerSecret = typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : null;
  const provided = typeof headerSecret === 'string' && headerSecret ? headerSecret : bearerSecret;

  if (!provided || !process.env.CRON_SECRET) {
    return false;
  }

  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(process.env.CRON_SECRET);
  return providedBuffer.length === expectedBuffer.length
    && crypto.timingSafeEqual(providedBuffer, expectedBuffer);
};

export default isCronRequestAuthorized;
