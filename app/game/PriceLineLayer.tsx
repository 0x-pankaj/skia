import { Circle, Group, Path, Skia } from '@shopify/react-native-skia';
import React from 'react';
import { useGridStore } from '../../state/gridStore';
import { usePriceStore } from '../../state/priceStore';
import { priceToY, timeToX } from '../../utils/coords';

export const PriceLineLayer: React.FC = () => {
  const points = usePriceStore((state) => state.points);
  const startTime = usePriceStore((state) => state.startTime);
  const basePrice = usePriceStore((state) => state.basePrice);
  const contentOffsetX = useGridStore((state) => state.contentOffsetX);
  const contentOffsetY = useGridStore((state) => state.contentOffsetY);
  const cellWidth = useGridStore((state) => state.cellWidth);
  const cellHeight = useGridStore((state) => state.cellHeight);

  if (points.length === 0) return null;

  // Create path for price line
  const path = Skia.Path.Make();
  let firstPoint = true;

  points.forEach((point) => {
    const x = timeToX(point.timestamp / 1000, startTime / 1000, cellWidth, contentOffsetX);
    const y = priceToY(point.price, basePrice, cellHeight, contentOffsetY);

    if (firstPoint) {
      path.moveTo(x, y);
      firstPoint = false;
    } else {
      path.lineTo(x, y);
    }
  });

  // Get last point for current price indicator
  const lastPoint = points[points.length - 1];
  const lastX = timeToX(lastPoint.timestamp / 1000, startTime / 1000, cellWidth, contentOffsetX);
  const lastY = priceToY(lastPoint.price, basePrice, cellHeight, contentOffsetY);

  return (
    <Group>
      <Path
        path={path}
        color="#ff00ff"
        style="stroke"
        strokeWidth={3}
      />
      <Circle
        cx={lastX}
        cy={lastY}
        r={8}
        color="#fff"
      />
      <Circle
        cx={lastX}
        cy={lastY}
        r={5}
        color="#ff00ff"
      />
    </Group>
  );
};