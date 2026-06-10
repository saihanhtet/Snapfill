export interface PieceDef {
  id: string;
  shape: boolean[][];
  colorIndex: number;
  weight: number;
  size: number;
}

export const PIECE_COLORS: readonly string[] = [
  'transparent', // 0 = empty
  '#FF4757',     // 1  single        red
  '#2196F3',     // 2  h2            blue
  '#4CAF50',     // 3  v2            green
  '#FFC107',     // 4  h3            amber
  '#9C27B0',     // 5  v3            purple
  '#FF5722',     // 6  sq2           deep-orange
  '#00BCD4',     // 7  L-shape       cyan
  '#E91E63',     // 8  J-shape       pink
  '#8BC34A',     // 9  T-shape       light-green
  '#009688',     // 10 S-shape       teal
  '#FF7043',     // 11 Z-shape       orange
  '#3F51B5',     // 12 rect 2×3      indigo
  '#F06292',     // 13 rect 3×2      soft-pink
];

function p(rows: string[]): boolean[][] {
  return rows.map(row => row.split('').map(c => c === '1'));
}

export const PIECES: readonly PieceDef[] = [
  { id: 'single',  shape: p(['1']),               colorIndex: 1,  weight: 5, size: 1 },
  { id: 'h2',      shape: p(['11']),               colorIndex: 2,  weight: 8, size: 2 },
  { id: 'v2',      shape: p(['1','1']),             colorIndex: 3,  weight: 8, size: 2 },
  { id: 'h3',      shape: p(['111']),               colorIndex: 4,  weight: 6, size: 3 },
  { id: 'v3',      shape: p(['1','1','1']),          colorIndex: 5,  weight: 6, size: 3 },
  { id: 'sq2',     shape: p(['11','11']),            colorIndex: 6,  weight: 7, size: 4 },
  { id: 'lshape',  shape: p(['10','10','11']),       colorIndex: 7,  weight: 4, size: 4 },
  { id: 'jshape',  shape: p(['01','01','11']),       colorIndex: 8,  weight: 4, size: 4 },
  { id: 'tshape',  shape: p(['111','010']),          colorIndex: 9,  weight: 4, size: 4 },
  { id: 'sshape',  shape: p(['011','110']),          colorIndex: 10, weight: 3, size: 4 },
  { id: 'zshape',  shape: p(['110','011']),          colorIndex: 11, weight: 3, size: 4 },
  { id: 'rect23',  shape: p(['111','111']),          colorIndex: 12, weight: 3, size: 6 },
  { id: 'rect32',  shape: p(['11','11','11']),       colorIndex: 13, weight: 3, size: 6 },
];
