/**
 * Format distance in km or metres.
 * @param {number} km
 * @returns {string}
 */
export function formatDistance(km) {
  const distance = Number(km) || 0;
  if (distance < 1) {
    return `${Math.round(distance * 1000)} m`;
  }
  return `${distance.toFixed(1)} km`;
}
