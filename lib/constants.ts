import { Dimensions } from 'react-native';

const { width: SCREEN_W } = Dimensions.get('window');

export const GRID_SIZE = 8;
export const CELL_SIZE = Math.floor((SCREEN_W - 32) / GRID_SIZE);
export const BOARD_SIZE_PX = CELL_SIZE * GRID_SIZE;
export const BOARD_H_MARGIN = (SCREEN_W - BOARD_SIZE_PX) / 2;
export const TRAY_CELL_SIZE = Math.floor(CELL_SIZE * 0.72);
export const LIFT_OFFSET = 90;

export const COLORS = {
  bg: '#0D0D1A',
  boardBg: '#12122A',
  emptyCell: '#1C1C3A',
  emptyCellBorder: '#252550',
  text: '#FFFFFF',
  subText: '#8888AA',
  scoreBar: '#0D0D1A',
  gameover: 'rgba(0,0,0,0.85)',
  gold: '#FFD700',
};
