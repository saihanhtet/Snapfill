import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Board } from '@/components/Board';
import { PieceTray } from '@/components/PieceTray';
import { BlockPiece } from '@/components/BlockPiece';
import { BannerAdFooter } from '@/components/BannerAdFooter';
import { useGameStore } from '@/store/gameStore';
import { isValidPlacement } from '@/lib/gameLogic';
import type { PieceDef } from '@/lib/pieceLibrary';
import type { Board as BoardType } from '@/lib/gameLogic';
import {
  CELL_SIZE,
  BOARD_SIZE_PX,
  BOARD_H_MARGIN,
  LIFT_OFFSET,
  COLORS,
  GRID_SIZE,
} from '@/lib/constants';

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

export default function GameScreen() {
  const router = useRouter();
  const board = useGameStore(s => s.board);
  const trayPieces = useGameStore(s => s.trayPieces);
  const score = useGameStore(s => s.score);
  const highScore = useGameStore(s => s.highScore);
  const gameOver = useGameStore(s => s.gameOver);
  const clearEvent = useGameStore(s => s.clearEvent);
  const placeTrayPiece = useGameStore(s => s.placeTrayPiece);
  const newGame = useGameStore(s => s.newGame);

  const [activeDragIndex, setActiveDragIndex] = useState(-1);
  const [ghost, setGhost] = useState<GhostState | null>(null);
  const [clearFlash, setClearFlash] = useState<ClearFlash | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);

  const boardRef = useRef<BoardType>(board);
  boardRef.current = board;
  const trayRef = useRef<(PieceDef | null)[]>(trayPieces);
  trayRef.current = trayPieces;

  const boardBoundsRef = useRef({ x: 0, y: 0, width: BOARD_SIZE_PX, height: BOARD_SIZE_PX });
  const boardViewRef = useRef<View>(null);

  const isDragging = useSharedValue(false);
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const activePieceIndex = useSharedValue(-1);
  const pieceWidthSV = useSharedValue(0);
  const pieceHeightSV = useSharedValue(0);

  // Score pulse
  const scoreScale = useSharedValue(1);
  const prevScore = useRef(score);
  useEffect(() => {
    if (score !== prevScore.current) {
      prevScore.current = score;
      scoreScale.value = withSequence(
        withTiming(1.4, { duration: 120 }),
        withSpring(1, { damping: 8, stiffness: 200 }),
      );
    }
  }, [score, scoreScale]);

  // Game over overlay animation
  const goScale = useSharedValue(0.72);
  const goBgOpacity = useSharedValue(0);
  useEffect(() => {
    if (gameOver) {
      goBgOpacity.value = withTiming(1, { duration: 280 });
      goScale.value = withSpring(1, { damping: 13, stiffness: 170 });
    } else {
      goBgOpacity.value = 0;
      goScale.value = 0.72;
    }
  }, [gameOver, goBgOpacity, goScale]);

  // Line clear flash
  useEffect(() => {
    if (!clearEvent) return;
    setClearFlash({ rows: clearEvent.rows, cols: clearEvent.cols, flashId: clearEvent.id });
    const t = setTimeout(() => setClearFlash(null), 700);
    return () => clearTimeout(t);
  }, [clearEvent]);

  const measureBoard = useCallback(() => {
    boardViewRef.current?.measureInWindow((x, y, w, h) => {
      boardBoundsRef.current = { x, y, width: w, height: h };
    });
  }, []);

  const updateGhost = useCallback((pieceIndex: number, absX: number, absY: number) => {
    const piece = trayRef.current[pieceIndex];
    if (!piece) { setGhost(null); return; }
    const bounds = boardBoundsRef.current;
    if (!bounds.width) { setGhost(null); return; }
    const pCols = piece.shape[0].length;
    const pRows = piece.shape.length;
    const pieceTopX = absX - (pCols * CELL_SIZE) / 2;
    const pieceTopY = absY - pRows * CELL_SIZE - LIFT_OFFSET;
    const targetCol = Math.floor((pieceTopX - bounds.x) / CELL_SIZE);
    const targetRow = Math.floor((pieceTopY - bounds.y) / CELL_SIZE);
    const inBounds =
      targetRow >= 0 && targetRow + pRows <= GRID_SIZE &&
      targetCol >= 0 && targetCol + pCols <= GRID_SIZE;
    if (!inBounds) { setGhost(null); return; }
    const valid = isValidPlacement(boardRef.current, piece, targetRow, targetCol);
    setGhost({ piece, row: targetRow, col: targetCol, isValid: valid });
  }, []);

  const handleDragStart = useCallback((pieceIndex: number, absX: number, absY: number) => {
    setActiveDragIndex(pieceIndex);
    updateGhost(pieceIndex, absX, absY);
  }, [updateGhost]);

  const handleDragUpdate = useCallback((pieceIndex: number, absX: number, absY: number) => {
    updateGhost(pieceIndex, absX, absY);
  }, [updateGhost]);

  const handleDragEnd = useCallback((pieceIndex: number, absX: number, absY: number) => {
    const piece = trayRef.current[pieceIndex];
    if (piece) {
      const bounds = boardBoundsRef.current;
      const pCols = piece.shape[0].length;
      const pRows = piece.shape.length;
      const pieceTopX = absX - (pCols * CELL_SIZE) / 2;
      const pieceTopY = absY - pRows * CELL_SIZE - LIFT_OFFSET;
      const targetCol = Math.floor((pieceTopX - bounds.x) / CELL_SIZE);
      const targetRow = Math.floor((pieceTopY - bounds.y) / CELL_SIZE);
      const inBounds =
        targetRow >= 0 && targetRow + pRows <= GRID_SIZE &&
        targetCol >= 0 && targetCol + pCols <= GRID_SIZE;
      if (inBounds && isValidPlacement(boardRef.current, piece, targetRow, targetCol)) {
        placeTrayPiece(pieceIndex, targetRow, targetCol);
      }
    }
    setActiveDragIndex(-1);
    setGhost(null);
  }, [placeTrayPiece]);

  const scoreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scoreScale.value }],
  }));

  const goBgStyle = useAnimatedStyle(() => ({
    opacity: goBgOpacity.value,
  }));

  const goCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: goScale.value }],
  }));

  const isNewHighScore = score > 0 && score === highScore;

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.scoreChip}>
            <Text style={styles.scoreLabel}>BEST</Text>
            <Text style={styles.scoreValue}>{highScore}</Text>
          </View>
          <Animated.View style={[styles.scoreChip, styles.mainScore, scoreStyle]}>
            <Text style={styles.scoreLabel}>SCORE</Text>
            <Text style={[styles.scoreValue, styles.mainScoreValue]}>{score}</Text>
          </Animated.View>
          <View style={styles.menuChip}>
            <TouchableOpacity
              onPress={() => setMenuVisible(true)}
              style={styles.menuBtn}
              hitSlop={12}
            >
              <Text style={styles.menuIcon}>☰</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Board */}
        <View
          ref={boardViewRef}
          style={styles.boardWrapper}
          onLayout={measureBoard}
        >
          <Board board={board} ghost={ghost} clearFlash={clearFlash} />
        </View>

        {/* Piece tray */}
        <View style={styles.trayWrapper}>
          <PieceTray
            trayPieces={trayPieces}
            activeDragIndex={activeDragIndex}
            isDragging={isDragging}
            dragX={dragX}
            dragY={dragY}
            activePieceIndex={activePieceIndex}
            pieceWidthSV={pieceWidthSV}
            pieceHeightSV={pieceHeightSV}
            handlers={{
              onStart: handleDragStart,
              onUpdate: handleDragUpdate,
              onEnd: handleDragEnd,
            }}
          />
        </View>
      </SafeAreaView>

      {/* Banner ad */}
      <BannerAdFooter />

      {/* Floating piece overlay */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {trayPieces.map((piece, i) =>
          piece ? (
            <FloatingPiece
              key={i}
              piece={piece}
              pieceIndex={i}
              isDragging={isDragging}
              activePieceIndex={activePieceIndex}
              dragX={dragX}
              dragY={dragY}
              pieceWidthSV={pieceWidthSV}
              pieceHeightSV={pieceHeightSV}
            />
          ) : null,
        )}
      </View>

      {/* ── GAME OVER overlay (shows on top of playground) ── */}
      {gameOver && (
        <Animated.View style={[styles.goOverlay, goBgStyle]}>
          <Animated.View style={[styles.goCard, goCardStyle]}>
            <Text style={styles.goTitle}>GAME OVER</Text>

            {isNewHighScore && (
              <View style={styles.newHsBadge}>
                <Text style={styles.newHsText}>✦ NEW HIGH SCORE ✦</Text>
              </View>
            )}

            <View style={styles.goScoreRow}>
              <View style={styles.goScoreBlock}>
                <Text style={styles.goScoreLabel}>SCORE</Text>
                <Text style={styles.goScoreNumber}>{score}</Text>
              </View>
              <View style={styles.goScoreDivider} />
              <View style={styles.goScoreBlock}>
                <Text style={styles.goScoreLabel}>BEST</Text>
                <Text style={styles.goScoreNumber}>{highScore}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.goPlayBtn}
              onPress={() => newGame()}
              activeOpacity={0.8}
            >
              <Text style={styles.goPlayText}>PLAY AGAIN</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.goHomeBtn}
              onPress={() => router.replace('/')}
              activeOpacity={0.8}
            >
              <Text style={styles.goHomeText}>⌂  HOME</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      )}

      {/* Pause menu overlay */}
      {menuVisible && (
        <View style={styles.menuOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuVisible(false)}
            activeOpacity={1}
          />
          <View style={styles.menuCard}>
            <Text style={styles.menuTitle}>PAUSED</Text>
            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => setMenuVisible(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.menuOptionText}>▶  RESUME</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => { setMenuVisible(false); newGame(); }}
              activeOpacity={0.7}
            >
              <Text style={styles.menuOptionText}>↺  NEW GAME</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => { setMenuVisible(false); router.replace('/'); }}
              activeOpacity={0.7}
            >
              <Text style={[styles.menuOptionText, styles.menuExitText]}>⌂  EXIT TO HOME</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

interface FloatingProps {
  piece: PieceDef;
  pieceIndex: number;
  isDragging: ReturnType<typeof useSharedValue<boolean>>;
  activePieceIndex: ReturnType<typeof useSharedValue<number>>;
  dragX: ReturnType<typeof useSharedValue<number>>;
  dragY: ReturnType<typeof useSharedValue<number>>;
  pieceWidthSV: ReturnType<typeof useSharedValue<number>>;
  pieceHeightSV: ReturnType<typeof useSharedValue<number>>;
}

function FloatingPiece({
  piece,
  pieceIndex,
  isDragging,
  activePieceIndex,
  dragX,
  dragY,
  pieceWidthSV,
  pieceHeightSV,
}: FloatingProps) {
  const style = useAnimatedStyle(() => {
    const active = isDragging.value && activePieceIndex.value === pieceIndex;
    return {
      position: 'absolute',
      opacity: active ? 1 : 0,
      left: dragX.value - pieceWidthSV.value / 2,
      top: dragY.value - pieceHeightSV.value - LIFT_OFFSET,
    };
  });

  return (
    <Animated.View style={style}>
      <BlockPiece piece={piece} cellSize={CELL_SIZE} opacity={0.92} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
  },
  topBar: {
    flexDirection: 'row',
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreChip: {
    flex: 1,
    alignItems: 'center',
  },
  mainScore: {
    flex: 1.4,
  },
  menuChip: {
    flex: 1,
    alignItems: 'flex-end',
    paddingRight: 4,
  },
  menuBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.emptyCell,
    borderRadius: 10,
  },
  menuIcon: {
    color: COLORS.subText,
    fontSize: 18,
  },
  scoreLabel: {
    color: COLORS.subText,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  scoreValue: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
  },
  mainScoreValue: {
    fontSize: 30,
    color: COLORS.gold,
  },
  boardWrapper: {
    width: BOARD_SIZE_PX,
    marginHorizontal: BOARD_H_MARGIN,
    marginTop: 6,
  },
  trayWrapper: {
    width: '100%',
    marginTop: 14,
  },

  // ── Game over overlay ──
  goOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goCard: {
    backgroundColor: '#1A1A35',
    borderRadius: 24,
    paddingVertical: 28,
    paddingHorizontal: 32,
    width: 300,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333360',
  },
  goTitle: {
    color: COLORS.text,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: 18,
  },
  newHsBadge: {
    backgroundColor: COLORS.gold,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 18,
  },
  newHsText: {
    color: '#000',
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 1,
  },
  goScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  goScoreBlock: {
    alignItems: 'center',
    flex: 1,
  },
  goScoreLabel: {
    color: COLORS.subText,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  goScoreNumber: {
    color: COLORS.text,
    fontSize: 34,
    fontWeight: '800',
  },
  goScoreDivider: {
    width: 1,
    height: 44,
    backgroundColor: '#333360',
    marginHorizontal: 16,
  },
  goPlayBtn: {
    backgroundColor: '#4A4AFF',
    borderRadius: 14,
    paddingVertical: 13,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  goPlayText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 2,
  },
  goHomeBtn: {
    paddingVertical: 8,
  },
  goHomeText: {
    color: COLORS.subText,
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 1,
  },

  // ── Pause menu ──
  menuOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCard: {
    backgroundColor: '#1A1A35',
    borderRadius: 20,
    paddingVertical: 8,
    width: 260,
    borderWidth: 1,
    borderColor: '#333360',
  },
  menuTitle: {
    color: COLORS.subText,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 3,
    textAlign: 'center',
    paddingVertical: 16,
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#252550',
    marginHorizontal: 16,
  },
  menuOption: {
    paddingVertical: 18,
    paddingHorizontal: 28,
  },
  menuOptionText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1,
  },
  menuExitText: {
    color: '#FF6B6B',
  },
});
