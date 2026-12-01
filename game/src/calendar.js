// Seasons and weather. A year is four seasons of SEASON_DAYS; each day rolls weather from a
// season table — rain waters every plot for free, a heat wave dries plots faster, snow slows
// winter crops but never kills them. The calendar panel shows today, the forecast and which
// crops the season rewards.
import { SEASONS, SEASON_DAYS } from './config.js';

export const WEATHER = {
  clear: { label: 'Clear', glyph: 'sun', dry: 1 },
  cloudy: { label: 'Cloudy', glyph: 'cloud', dry: 0.5 },
  rain: { label: 'Rain', glyph: 'rain', dry: -1 }, // rain waters every plot
  heat: { label: 'Heat wave', glyph: 'heat', dry: 2 },
  snow: { label: 'Snow', glyph: 'snow', dry: 0.25 },
};

const TABLE = {
  Spring: [['clear', 4], ['cloudy', 3], ['rain', 3], ['heat', 1]],
  Summer: [['clear', 5], ['cloudy', 2], ['heat', 3], ['rain', 1]],
  Autumn: [['clear', 4], ['cloudy', 4], ['rain', 2], ['heat', 0.5]],
  Winter: [['cloudy', 4], ['snow', 4], ['clear', 1]],
};

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length];
}

export function dayOfSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}

export function rollWeather(day, random) {
  const table = TABLE[seasonOf(day)];
  const total = table.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random.next() * total;
  for (const [name, weight] of table) {
    roll -= weight;
    if (roll <= 0) return name;
  }
  return table[0][0];
}

export function forecast(day, random, count = 4) {
  const days = [];
  for (let ahead = 1; ahead <= count; ahead += 1) {
    days.push({ day: day + ahead, weather: rollWeather(day + ahead, random) });
  }
  return days;
}
