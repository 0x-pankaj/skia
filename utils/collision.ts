//utils/collision.ts
import { Bet } from '../types/bet';
import { PricePoint } from '../types/price';
import { PRICE_STEP, TIME_STEP } from './coords';

/**
 * Convert price point to grid indices
 */
export function pricePointToIndices(
  point: PricePoint,
  startTime: number,
  basePrice: number
): { timeIndex: number; priceIndex: number } {
  const timeIndex = Math.floor((point.timestamp - startTime) / TIME_STEP);
  const priceIndex = Math.floor((basePrice - point.price) / PRICE_STEP);
  return { timeIndex, priceIndex };
}

/**
 * Check if a price point collides with a bet
 */
export function checkCollision(
  point: PricePoint,
  bet: Bet,
  startTime: number,
  basePrice: number
): boolean {
  const { timeIndex, priceIndex } = pricePointToIndices(point, startTime, basePrice);
  return timeIndex === bet.timeIndex && priceIndex === bet.priceIndex;
}

/**
 * Check line segment for collisions with bets
 * Uses Bresenham-like algorithm to check all cells the line passes through
 */
export function checkLineSegmentCollisions(
  point1: PricePoint,
  point2: PricePoint,
  bets: Map<string, Bet>,
  startTime: number,
  basePrice: number
): Bet[] {
  const collisions: Bet[] = [];
  
  const { timeIndex: t1, priceIndex: p1 } = pricePointToIndices(point1, startTime, basePrice);
  const { timeIndex: t2, priceIndex: p2 } = pricePointToIndices(point2, startTime, basePrice);
  
  // Check all cells between the two points
  const dt = Math.abs(t2 - t1);
  const dp = Math.abs(p2 - p1);
  const steps = Math.max(dt, dp);
  
  for (let i = 0; i <= steps; i++) {
    const t = Math.round(t1 + (t2 - t1) * (i / steps));
    const p = Math.round(p1 + (p2 - p1) * (i / steps));
    
    const key = `${t},${p}`;
    const bet = bets.get(key);
    
    if (bet && !bet.settled) {
      collisions.push(bet);
    }
  }
  
  return collisions;
}

/**
 * Create a map key for bet lookup
 */
export function getBetMapKey(timeIndex: number, priceIndex: number): string {
  return `${timeIndex},${priceIndex}`;
}