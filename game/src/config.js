// Every tunable number of the garden in one place: board size, tool costs, day length and the
// layout rectangles the renderer and the HUD share. Nothing else hard-codes a pixel.
export const BOARD = { cols: 7, rows: 4, tile: 132, originX: 218, originY: 148 };

export const CANVAS = { width: 1280, height: 720 };

export const WELL = { x: 88, y: 62, radius: 40 }; // refill the watering can here

export const CAN = { capacity: 4 }; // watering can charges per refill

export const SEASON_DAYS = 16; // days per season
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

export const START_COINS = 30;

export const TOOLS = [
  { id: 'hoe', label: 'Hoe', key: '1', hint: 'till soil' },
  { id: 'seed', label: 'Seeds', key: '2', hint: 'plant the selected seed' },
  { id: 'water', label: 'Can', key: '3', hint: 'water a plot' },
  { id: 'hand', label: 'Hand', key: '4', hint: 'harvest or clear' },
];

export const SELL_BONUS = { match: 1.5, off: 0.7 }; // in-season vs out-of-season sale multiplier

export const COLORS = {
  bg: '#1d2a1e',
  grassA: '#3f7a3c',
  grassB: '#457f40',
  soilDry: '#8a6a44',
  soilWet: '#5e4626',
  tilledDry: '#9b7a50',
  tilledWet: '#6b4f2e',
  panel: '#243524',
  panelEdge: '#e9dcae',
  text: '#f3ecca',
  accent: '#f2b23e',
  danger: '#d96a4a',
};
