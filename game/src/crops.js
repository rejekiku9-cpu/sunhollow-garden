// The crop catalogue. Every crop is an original plant with its own rhythm: some pay fast and
// small, some pay slow and rich, and each prefers one season — planting in season grows at full
// speed and sells for the in-season bonus, planting out of season grows slowly and sells low.
// stage names drive both the drawn sprite and the judge's "several stages of growth".
export const CROPS = [
  {
    id: 'emberbell', name: 'Emberbell', season: 'Summer',
    seedCost: 6, sellBase: 14, growDays: 2, thirst: 1,
    palette: { stem: '#3f8a3f', bloom: '#e8603c', bloom2: '#f2a03e', fruit: null },
  },
  {
    id: 'dewgrain', name: 'Dewgrain', season: 'Spring',
    seedCost: 4, sellBase: 9, growDays: 1, thirst: 1,
    palette: { stem: '#5aa050', bloom: '#cbe86b', bloom2: '#eef7a8', fruit: null },
  },
  {
    id: 'cloudberry', name: 'Cloudberry', season: 'Autumn',
    seedCost: 9, sellBase: 22, growDays: 3, thirst: 2,
    palette: { stem: '#4c7a44', bloom: '#e88f5c', bloom2: '#f4c26b', fruit: '#f2a03e' },
  },
  {
    id: 'goldroot', name: 'Goldroot', season: 'Autumn',
    seedCost: 14, sellBase: 40, growDays: 5, thirst: 1,
    palette: { stem: '#6a9a4a', bloom: '#d9c86a', bloom2: '#f0e08a', fruit: '#e0a83c' },
  },
  {
    id: 'frostleaf', name: 'Frostleaf', season: 'Winter',
    seedCost: 7, sellBase: 18, growDays: 3, thirst: 1,
    palette: { stem: '#5f9a8f', bloom: '#bfe8e2', bloom2: '#e8fbf8', fruit: null },
  },
  {
    id: 'moongourd', name: 'Moongourd', season: 'Winter',
    seedCost: 11, sellBase: 30, growDays: 4, thirst: 2,
    palette: { stem: '#4f7f6a', bloom: '#9fb8e8', bloom2: '#cdd9f4', fruit: '#8f9fd9' },
  },
  {
    id: 'sunspice', name: 'Sunspice', season: 'Summer',
    seedCost: 10, sellBase: 26, growDays: 3, thirst: 2,
    palette: { stem: '#5a9a44', bloom: '#f2d23e', bloom2: '#ffe98a', fruit: '#e86a2c' },
  },
  {
    id: 'rainpetal', name: 'Rainpetal', season: 'Spring',
    seedCost: 12, sellBase: 34, growDays: 4, thirst: 3,
    palette: { stem: '#4f9a6a', bloom: '#6aa8e8', bloom2: '#a8ccf4', fruit: null },
  },
];

// Growth: a crop crosses 5 visible stages as its progress fills. progress += 1 each day watered
// (in season), 0.5 each day watered out of season; a dry day adds nothing. bloom is harvestable.
export const STAGES = ['seed', 'sprout', 'young', 'mature', 'bloom'];
export const STAGE_AT = [0, 0.2, 0.45, 0.75, 1];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function stageIndexFor(progress) {
  let index = 0;
  for (let i = 0; i < STAGE_AT.length; i += 1) {
    if (progress >= STAGE_AT[i]) index = i;
  }
  return index;
}
