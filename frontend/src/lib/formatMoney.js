/**
 * Formatage monétaire localisé pour l'affichage écran.
 * fr : « 4 400,00 € » (espace insécable milliers) — en : "€4,400.00"
 */
const formatters = new Map();

const getFormatter = (locale) => {
  const key = locale === 'en' ? 'en' : 'fr-FR';
  if (!formatters.has(key)) {
    formatters.set(key, new Intl.NumberFormat(key, {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }));
  }
  return formatters.get(key);
};

export const formatEuro = (value, locale = 'fr') =>
  getFormatter(locale).format(Number(value) || 0);

export default formatEuro;
