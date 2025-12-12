//state/betStore.ts
import { create } from 'zustand';
import { Bet, BetPlacement } from '../types/bet';
import { getBetMapKey } from '../utils/collision';
import { calculatePayout } from '../utils/odds';

interface BetStore {
  bets: Bet[];
  betMap: Map<string, Bet>;
  pendingBet: BetPlacement | null;
  
  // Actions
  setPendingBet: (bet: BetPlacement | null) => void;
  placeBet: (betId: string, placement: BetPlacement) => void;
  settleBet: (betId: string, won: boolean) => void;
  getBetAtCell: (timeIndex: number, priceIndex: number) => Bet | undefined;
  getActiveBets: () => Bet[];
}

export const useBetStore = create<BetStore>((set, get) => ({
  bets: [],
  betMap: new Map(),
  pendingBet: null,

  setPendingBet: (bet) => set({ pendingBet: bet }),

  placeBet: (betId, placement) => set((state) => {
    const bet: Bet = {
      id: betId,
      timeIndex: placement.timeIndex,
      priceIndex: placement.priceIndex,
      stake: placement.stake,
      odds: placement.odds,
      timestamp: Date.now(),
      settled: false,
    };

    const key = getBetMapKey(placement.timeIndex, placement.priceIndex);
    const newBetMap = new Map(state.betMap);
    newBetMap.set(key, bet);

    return {
      bets: [...state.bets, bet],
      betMap: newBetMap,
      pendingBet: null,
    };
  }),

  settleBet: (betId, won) => set((state) => {
    const bet = state.bets.find(b => b.id === betId);
    if (!bet) return state;

    const payout = won ? calculatePayout(bet.stake, bet.odds) : 0;

    const updatedBets = state.bets.map(b =>
      b.id === betId
        ? { ...b, settled: true, won, payout }
        : b
    );

    return { bets: updatedBets };
  }),

  getBetAtCell: (timeIndex, priceIndex) => {
    const key = getBetMapKey(timeIndex, priceIndex);
    return get().betMap.get(key);
  },

  getActiveBets: () => {
    return get().bets.filter(b => !b.settled);
  },
}));