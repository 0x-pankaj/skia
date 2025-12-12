import { Canvas, useCanvasRef } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import { Dimensions, Platform, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue } from 'react-native-reanimated';
import { useBetStore } from '../../state/betStore';
import { useGridStore } from '../../state/gridStore';
import { usePriceStore } from '../../state/priceStore';
import { snapToGrid } from '../../utils/coords';
import { calculateOdds } from '../../utils/odds';
import { BetLayer } from './BetLayer';
import { GridLayer } from './GridLayer';
import { PriceLineLayer } from './PriceLineLayer';

const { width, height } = Dimensions.get('window');

export const CanvasView: React.FC = () => {
  const canvasRef = useCanvasRef();
  
  const setOffset = useGridStore((state) => state.setOffset);
  const contentOffsetX = useGridStore((state) => state.contentOffsetX);
  const contentOffsetY = useGridStore((state) => state.contentOffsetY);
  const followLive = useGridStore((state) => state.followLive);
  const setFollowLive = useGridStore((state) => state.setFollowLive);
  const cellWidth = useGridStore((state) => state.cellWidth);
  const cellHeight = useGridStore((state) => state.cellHeight);
  const getCurrentTimeIndex = usePriceStore((state) => state.getCurrentTimeIndex);
  const getCurrentPriceIndex = usePriceStore((state) => state.getCurrentPriceIndex);
  const setPendingBet = useBetStore((state) => state.setPendingBet);

  const offsetX = useSharedValue(contentOffsetX);
  const offsetY = useSharedValue(contentOffsetY);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  // Auto-follow live price
  useEffect(() => {
    if (followLive) {
      const currentTimeIndex = getCurrentTimeIndex();
      const targetX = -currentTimeIndex * cellWidth + width / 2;
      offsetX.value = targetX;
      runOnJS(setOffset)(targetX, offsetY.value);
    }
  }, [followLive, getCurrentTimeIndex()]);

  const handleTap = (x: number, y: number) => {
    // Snap to nearest grid cell
    const { timeIndex, priceIndex } = snapToGrid(
      x,
      y,
      cellWidth,
      cellHeight,
      contentOffsetX,
      contentOffsetY
    );

    // Don't allow bets on past cells
    const currentTimeIndex = getCurrentTimeIndex();
    if (timeIndex <= currentTimeIndex) {
      return;
    }

    // Calculate odds
    const currentPriceIndex = getCurrentPriceIndex();
    const odds = calculateOdds(
      timeIndex,
      priceIndex,
      currentTimeIndex,
      currentPriceIndex
    );

    // Trigger haptic feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Open bet modal
    setPendingBet({
      timeIndex,
      priceIndex,
      stake: 10,
      odds,
    });
  };

  const tapGesture = Gesture.Tap()
    .onEnd((event) => {
      runOnJS(handleTap)(event.x, event.y);
    });

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startX.value = offsetX.value;
      startY.value = offsetY.value;
      runOnJS(setFollowLive)(false);
    })
    .onUpdate((event) => {
      offsetX.value = startX.value + event.translationX;
      offsetY.value = startY.value + event.translationY;
      
      runOnJS(setOffset)(offsetX.value, offsetY.value);
    });

  const composed = Gesture.Race(panGesture, tapGesture);


  if (Platform.OS === 'web') {
    return (
      <View style={[styles.canvas, { justifyContent: 'center', alignItems: 'center' }]}> 
        <View style={{ padding: 24, backgroundColor: '#222', borderRadius: 12 }}>
          <Text style={{ color: '#fff', fontSize: 18, textAlign: 'center' }}>
            Skia Canvas is not supported on web in this project.
          </Text>
          <Text style={{ color: '#ff8888', fontSize: 14, textAlign: 'center', marginTop: 8 }}>
            (Error: Expected arraybuffer as first parameter)
          </Text>
        </View>
      </View>
    );
  }

  return (
    <GestureDetector gesture={composed}>
      <Canvas ref={canvasRef} style={styles.canvas}>
        <GridLayer />
        <BetLayer />
        <PriceLineLayer />
      </Canvas>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    backgroundColor: '#0d0d1f',
  },
});