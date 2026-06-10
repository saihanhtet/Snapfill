import React from 'react';
import { View } from 'react-native';
import type { PieceDef } from '@/lib/pieceLibrary';
import { PIECE_COLORS } from '@/lib/pieceLibrary';

interface Props {
  piece: PieceDef;
  cellSize: number;
  opacity?: number;
  ghost?: boolean;
}

export function BlockPiece({ piece, cellSize, opacity = 1, ghost = false }: Props) {
  const color = PIECE_COLORS[piece.colorIndex] ?? '#888';
  const gap = Math.max(1, Math.floor(cellSize * 0.05));
  const inner = cellSize - gap * 2;

  return (
    <View style={{ flexDirection: 'column' }}>
      {piece.shape.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {row.map((filled, c) => (
            <View
              key={c}
              style={{
                width: cellSize,
                height: cellSize,
                padding: gap,
              }}
            >
              {filled && (
                <View
                  style={{
                    width: inner,
                    height: inner,
                    borderRadius: Math.max(2, Math.floor(inner * 0.18)),
                    backgroundColor: ghost ? 'rgba(255,255,255,0.25)' : color,
                    borderWidth: ghost ? 1.5 : 0,
                    borderColor: ghost ? color : undefined,
                    opacity,
                  }}
                />
              )}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
