import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import type { Board as BoardType } from '@/lib/gameLogic';
import type { PieceDef } from '@/lib/pieceLibrary';
import { PIECE_COLORS } from '@/lib/pieceLibrary';
import { CELL_SIZE, COLORS, GRID_SIZE } from '@/lib/constants';

interface GhostState {
  piece: PieceDef;
  row: number;
  col: number;
  isValid: boolean;
}

interface ClearFlash {
  rows: number[];
  cols: number[];
  flashId: number;
}

interface Props {
  board: BoardType;
  ghost: GhostState | null;
  clearFlash: ClearFlash | null;
}

function FlashRow({ flashId }: { flashId: number }) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withSequence(
      withTiming(1, { duration: 0 }),
      withTiming(0.9, { duration: 80 }),
      withTiming(1, { duration: 80 }),
      withTiming(0.8, { duration: 80 }),
      withDelay(60, withTiming(0, { duration: 300 })),
    );
  // flashId change re-triggers the animation
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flashId]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { backgroundColor: '#FFD700', borderRadius: 4 }, style]}
      pointerEvents="none"
    />
  );
}

export function Board({ board, ghost, clearFlash }: Props) {
  const cellSize = CELL_SIZE;
  const gap = Math.max(1, Math.floor(cellSize * 0.05));
  const innerSize = cellSize - gap * 2;
  const radius = Math.max(2, Math.floor(innerSize * 0.18));

  function isGhostCell(r: number, c: number): boolean {
    if (!ghost) return false;
    const { piece, row, col } = ghost;
    const pr = r - row;
    const pc = c - col;
    if (pr < 0 || pr >= piece.shape.length) return false;
    if (pc < 0 || pc >= piece.shape[0].length) return false;
    return piece.shape[pr][pc];
  }

  function isFlashCell(r: number, c: number): boolean {
    if (!clearFlash) return false;
    return clearFlash.rows.includes(r) || clearFlash.cols.includes(c);
  }

  return (
    <View style={styles.board}>
      {Array.from({ length: GRID_SIZE }, (_, r) => (
        <View key={r} style={styles.row}>
          {Array.from({ length: GRID_SIZE }, (_, c) => {
            const value = board[r][c];
            const filled = value !== 0;
            const ghostHere = isGhostCell(r, c);
            const flashHere = isFlashCell(r, c);
            const color = filled ? (PIECE_COLORS[value] ?? '#888') : undefined;
            const ghostColor = ghost
              ? (PIECE_COLORS[ghost.piece.colorIndex] ?? '#888')
              : '#FFF';

            return (
              <View
                key={c}
                style={[
                  styles.cellOuter,
                  { width: cellSize, height: cellSize, padding: gap },
                ]}
              >
                <View
                  style={[
                    styles.cellInner,
                    {
                      width: innerSize,
                      height: innerSize,
                      borderRadius: radius,
                      backgroundColor: filled
                        ? color
                        : ghostHere
                          ? (ghost?.isValid ? 'rgba(255,255,255,0.20)' : 'rgba(255,80,80,0.20)')
                          : COLORS.emptyCell,
                      borderWidth: ghostHere ? 1.5 : filled ? 0 : 0,
                      borderColor: ghostHere
                        ? (ghost?.isValid ? ghostColor : '#FF4444')
                        : undefined,
                    },
                  ]}
                >
                  {flashHere && clearFlash && (
                    <FlashRow flashId={clearFlash.flashId} />
                  )}
                </View>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    backgroundColor: COLORS.boardBg,
    borderRadius: 8,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
  cellOuter: {
    // no bg — transparent so board bg shows through gaps
  },
  cellInner: {
    overflow: 'hidden',
  },
});
