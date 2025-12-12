//state/priceStore.ts
import { create } from 'zustand';
import { PricePoint } from '../types/price';

interface PriceStore {
  points: PricePoint[];
  currentPrice: number;
  startTime: number;
  basePrice: number;
  
  addPoint: (point: PricePoint) => void;
  getCurrentTimeIndex: () => number;
  getCurrentPriceIndex: () => number;
  reset: () => void;
}

const MAX_POINTS = 600; // Keep last 10 minutes of data

export const usePriceStore = create<PriceStore>((set, get) => ({
  points: [],
  currentPrice: 3820,
  startTime: Date.now(),
  basePrice: 3820,

  addPoint: (point) => set((state) => {
    const newPoints = [...state.points, point];
    
    // Keep only recent points
    if (newPoints.length > MAX_POINTS) {
      newPoints.shift();
    }

    return {
      points: newPoints,
      currentPrice: point.price,
    };
  }),

  getCurrentTimeIndex: () => {
    const state = get();
    if (state.points.length === 0) return 0;
    const lastPoint = state.points[state.points.length - 1];
    return Math.floor((lastPoint.timestamp - state.startTime) / 5000); // 5 second cells
  },

  getCurrentPriceIndex: () => {
    const state = get();
    return Math.floor((state.basePrice - state.currentPrice) / 5); // 5 unit cells
  },

  reset: () => set({
    points: [],
    currentPrice: 3820,
    startTime: Date.now(),
    basePrice: 3820,
  }),
}));