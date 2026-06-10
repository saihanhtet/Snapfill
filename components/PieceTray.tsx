import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { SharedValue } from 'react-native-reanimated';
import { runOnJS } from 'react-native-reanimated';
import type { PieceDef } from '@/lib/pieceLibrary';
import { BlockPiece } from './BlockPiece';
import { TRAY_CELL_SIZE, CELL_SIZE, LIFT_OFFSET, COLORS } from '@/lib/constants';

interface DragHandlers {
  onStart: (pieceIndex: number, absX: number, absY: number) => void;
  onUpdate: (pieceIndex: number, absX: number, absY: number) => void;
  onEnd: (pieceIndex: number, absX: number, absY: number) => void;
}

interface Props {
  trayPieces: (PieceDef | null)[];
  activeDragIndex: number;
  isDragging: SharedValue<boolean>;
  dragX: SharedValue<number>;
  dragY: SharedValue<number>;
  activePieceIndex: SharedValue<number>;
  pieceWidthSV: SharedValue<number>;
  pieceHeightSV: SharedValue<number>;
  handlers: DragHandlers;
}

interface SlotProps {
  piece: PieceDef | null;
  index: number;
  isActive: boolean;
  isDragging: SharedValue<boolean>;
  dragX: SharedValue<number>;
  dragY: SharedValue<number>;
  activePieceIndex: SharedValue<number>;
  pieceWidthSV: SharedValue<number>;
  pieceHeightSV: SharedValue<number>;
  handlers: DragHandlers;
}

function TraySlot({
  piece,
  index,
  isActive,
  isDragging,
  dragX,
  dragY,
  activePieceIndex,
  pieceWidthSV,
  pieceHeightSV,
  handlers,
}: SlotProps) {
  const pCols = piece ? piece.shape[0].length : 0;
  const pRows = piece ? piece.shape.length : 0;
  const pw = pCols * CELL_SIZE;
  const ph = pRows * CELL_SIZE;

  const pan = Gesture.Pan()
    .enabled(piece !== null)
    .onStart((e) => {
      'worklet';
      pieceWidthSV.value = pw;
      pieceHeightSV.value = ph;
      isDragging.value = true;
      activePieceIndex.value = index;
      dragX.value = e.absoluteX;
      dragY.value = e.absoluteY;
      runOnJS(handlers.onStart)(index, e.absoluteX, e.absoluteY);
    })
    .onUpdate((e) => {
      'worklet';
      dragX.value = e.absoluteX;
      dragY.value = e.absoluteY;
      runOnJS(handlers.onUpdate)(index, e.absoluteX, e.absoluteY);
    })
    .onEnd((e) => {
      'worklet';
      isDragging.value = false;
      activePieceIndex.value = -1;
      runOnJS(handlers.onEnd)(index, e.absoluteX, e.absoluteY);
    });

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.slot}>
        {piece ? (
          <View style={{ opacity: isActive ? 0.25 : 1 }}>
            <BlockPiece piece={piece} cellSize={TRAY_CELL_SIZE} />
          </View>
        ) : (
          <View style={styles.emptySlot} />
        )}
      </View>
    </GestureDetector>
  );
}

export function PieceTray({
  trayPieces,
  activeDragIndex,
  isDragging,
  dragX,
  dragY,
  activePieceIndex,
  pieceWidthSV,
  pieceHeightSV,
  handlers,
}: Props) {
  return (
    <View style={styles.tray}>
      {trayPieces.map((piece, i) => (
        <TraySlot
          key={i}
          piece={piece}
          index={i}
          isActive={activeDragIndex === i}
          isDragging={isDragging}
          dragX={dragX}
          dragY={dragY}
          activePieceIndex={activePieceIndex}
          pieceWidthSV={pieceWidthSV}
          pieceHeightSV={pieceHeightSV}
          handlers={handlers}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tray: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    backgroundColor: COLORS.boardBg,
    borderRadius: 12,
    marginHorizontal: 8,
  },
  slot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TRAY_CELL_SIZE * 3 + 12,
  },
  emptySlot: {
    width: TRAY_CELL_SIZE * 2,
    height: TRAY_CELL_SIZE * 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.emptyCellBorder,
    borderStyle: 'dashed',
  },
});
