/**
 * Format amount as Nepali Rupee currency string.
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  const value = Math.ceil(Number(amount) || 0);
  return `NPR ${value.toLocaleString('en-NP')}`;
}
