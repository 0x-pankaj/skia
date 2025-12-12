import { Group, Line } from '@shopify/react-native-skia';
import React from 'react';
import { Dimensions } from 'react-native';
import { useGridStore } from '../../state/gridStore';
import { usePriceStore } from '../../state/priceStore';

const { width, height } = Dimensions.get('window');

export const GridLayer: React.FC = () => {
  const contentOffsetX = useGridStore((state) => state.contentOffsetX);
  const contentOffsetY = useGridStore((state) => state.contentOffsetY);
  const cellWidth = useGridStore((state) => state.cellWidth);
  const cellHeight = useGridStore((state) => state.cellHeight);
  const basePrice = usePriceStore((state) => state.basePrice);
  const startTime = usePriceStore((state) => state.startTime);

  // Calculate visible grid range
  const minTimeIndex = Math.floor(-contentOffsetX / cellWidth) - 1;
  const maxTimeIndex = Math.ceil((width - contentOffsetX) / cellWidth) + 1;
  const minPriceIndex = Math.floor(-contentOffsetY / cellHeight) - 1;
  const maxPriceIndex = Math.ceil((height - contentOffsetY) / cellHeight) + 1;

  // Draw vertical lines (time)
  const verticalLines = [];
  for (let i = minTimeIndex; i <= maxTimeIndex; i++) {
    const x = i * cellWidth + contentOffsetX;
    if (x >= 0 && x <= width) {
      verticalLines.push(
        <Line
          key={`v-${i}`}
          p1={{ x, y: 0 }}
          p2={{ x, y: height }}
          color="rgba(16, 243, 130, 0.93)"
          strokeWidth={1}
        />
      );
    }
  }

  // Draw horizontal lines (price)
  const horizontalLines = [];
  for (let i = minPriceIndex; i <= maxPriceIndex; i++) {
    const y = i * cellHeight + contentOffsetY;
    if (y >= 0 && y <= height) {
      horizontalLines.push(
        <Line
          key={`h-${i}`}
          p1={{ x: 0, y }}
          p2={{ x: width, y }}
          color="rgba(16, 243, 54, 0.93)"
          strokeWidth={1}
        />
      );
    }
  }

  return (
    <Group>
      {verticalLines}
      {horizontalLines}
    </Group>
  );
};