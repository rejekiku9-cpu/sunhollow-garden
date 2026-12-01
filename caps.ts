// The scorer's caps for this game entry, as one named constant main.ts hands to buildDossier.
// Numbers are the reference gate's; caps.ts keeps main.ts to its own single job.
import type { DossierCaps } from './vendor/makefun-game.ts';

export const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
