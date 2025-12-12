//utils/odds.ts
const ALPHA = 0.35;
const HOUSE_EDGE = 0.05;

/**
 * Calculate odds for a grid cell based on distance from current position
 */
export function calculateOdds(
  targetTimeIndex: number,
  targetPriceIndex: number,
  currentTimeIndex: number,
  currentPriceIndex: number
): number {
  const dx = Math.abs(targetTimeIndex - currentTimeIndex);
  const dy = Math.abs(targetPriceIndex - currentPriceIndex);
  
  // Euclidean distance
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  // Probability decreases exponentially with distance
  const probability = Math.exp(-ALPHA * distance);
  
  // Raw odds (inverse of probability)
  const rawOdds = 1 / probability;
  
  // Apply house edge
  const odds = rawOdds * (1 - HOUSE_EDGE);
  
  // Minimum odds of 1.1x
  return Math.max(1.1, odds);
}

/**
 * Format odds for display (e.g., "2.5x")
 */
export function formatOdds(odds: number): string {
  return `${odds.toFixed(2)}x`;
}

/**
 * Calculate potential payout
 */
export function calculatePayout(stake: number, odds: number): number {
  return stake * odds;
}