import { Group, Rect, Text } from '@shopify/react-native-skia';
import React from 'react';
import { useBetStore } from '../../state/betStore';
import { useGridStore } from '../../state/gridStore';
import { getCellCenter } from '../../utils/coords';
import { formatOdds } from '../../utils/odds';

export const BetLayer: React.FC = () => {
  const bets = useBetStore((state) => state.bets);
  const contentOffsetX = useGridStore((state) => state.contentOffsetX);
  const contentOffsetY = useGridStore((state) => state.contentOffsetY);
  const cellWidth = useGridStore((state) => state.cellWidth);
  const cellHeight = useGridStore((state) => state.cellHeight);

  return (
    <Group>
      {bets.filter(bet => !bet.settled).map((bet) => {
        const center = getCellCenter(
          bet.timeIndex,
          bet.priceIndex,
          cellWidth,
          cellHeight,
          contentOffsetX,
          contentOffsetY
        );

        const size = cellWidth * 1;
        const height = cellHeight * 1;
        const x = center.x - size / 2;
        const y = center.y - size / 2;

        return (
          <Group key={bet.id}>
            <Rect
              x={x}
              y={y}
              width={size}
              height={height}
              color="rgba(255, 215, 0, 0.8)"
            />
            <Text
              x={center.x}
              y={center.y - 5}
              text={`$${bet.stake}`}
              color="#000"
              font = {null}
              // size={14}
            />
            <Text
              x={center.x}
              y={center.y + 12}
              text={formatOdds(bet.odds)}
              color="#000"
              font = {null}
              // size={12}
            />
          </Group>
        );
      })}
    </Group>
  );
};