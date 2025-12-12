//app/game/index.tsx
import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { BetModal } from '../../components/BetModal';
import { FollowButton } from '../../components/FollowButton';
import { WalletDisplay } from '../../components/WalletDisplay';
import { settleBet } from '../../server/mockAPI';
import { startPriceFeed, stopPriceFeed } from '../../server/mockFeed';
import { useBetStore } from '../../state/betStore';
import { usePriceStore } from '../../state/priceStore';
import { useWalletStore } from '../../state/walletStore';
import { checkLineSegmentCollisions } from '../../utils/collision';
import { CanvasView } from './CanvasView';

export default function GameScreen() {
  const addPoint = usePriceStore((state) => state.addPoint);
  const points = usePriceStore((state) => state.points);
  const startTime = usePriceStore((state) => state.startTime);
  const basePrice = usePriceStore((state) => state.basePrice);
  const betMap = useBetStore((state) => state.betMap);
  const settleBetAction = useBetStore((state) => state.settleBet);
  const addPayout = useWalletStore((state) => state.addPayout);

  useEffect(() => {
    // Start price feed
    const client = startPriceFeed();

    client.on('price', (pricePoint) => {
      addPoint(pricePoint);
    });

    return () => {
      stopPriceFeed();
    };
  }, []);

  // Collision detection
  useEffect(() => {
    if (points.length < 2) return;

    const lastPoint = points[points.length - 1];
    const prevPoint = points[points.length - 2];

    // Check for collisions
    const collisions = checkLineSegmentCollisions(
      prevPoint,
      lastPoint,
      betMap,
      startTime,
      basePrice
    );

    // Settle each collision
    collisions.forEach(async (bet) => {
      const response = await settleBet(bet.id, true, bet.stake, bet.odds);
      
      if (response.success) {
        settleBetAction(bet.id, response.won);
        if (response.won) {
          addPayout(response.payout, bet.id);
        }
      }
    });
  }, [points]);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <CanvasView />
      <WalletDisplay />
      <FollowButton />
      <BetModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d1f',
  },
});