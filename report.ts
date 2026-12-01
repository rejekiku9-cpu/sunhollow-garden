// Explains every dossier refusal, not only buildDossier's first: walk the tree and the
// screenshots the way the scorer does and print one line per problem, then buildDossier's own
// words. Lives apart from main.ts so the hand-in program stays a straight line.
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { DOSSIER_CAPS } from './caps.ts';

export function reportRefusals(out: string, err: Error): string {
  let found: string[] = [];
  try {
    found = collectRefusals(out);
  } catch {
    // a file removed mid-walk: buildDossier's own message below still names the refusal
  }
  const lines = found.length === 0
    ? [`main.ts: no dossier.json written: ${err.message}`]
    : [
      `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
      ...found.map((line) => `  ${line}`),
      `(buildDossier stopped at the first it met: ${err.message})`,
    ];
  return lines.join('\n');
}

function collectRefusals(out: string): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');

  // game/: plain files and directories within the caps, index.html at the root
  const gameDir = join(out, 'game');
  try {
    const files: number[] = [];
    let entries = 0;
    let totalBytes = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const e of readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true })) {
        entries += 1;
        const st = lstatSync(join(gameDir, rel, e.name));
        if (st.isDirectory()) stack.push(rel === '' ? e.name : `${rel}/${e.name}`);
        else if (st.isFile()) { files.push(st.size); totalBytes += st.size; }
        else found.push(`dossier: game/${rel}/${e.name} is not a plain file or directory`);
      }
    }
    if (entries > DOSSIER_CAPS.game_max_files) found.push(`dossier cap: game/ has ${n(entries)} entries (max ${n(DOSSIER_CAPS.game_max_files)})`);
    if (totalBytes > DOSSIER_CAPS.game_max_bytes) found.push(`dossier cap: game/ files come to ${n(totalBytes)} bytes (max ${n(DOSSIER_CAPS.game_max_bytes)})`);
  } catch {
    found.push('dossier: game/ is missing or cannot be read');
  }

  // screenshots/: 3-4 whole PNG or JPEG images within the byte cap
  const shotsDir = join(out, 'screenshots');
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length < 3) found.push(`dossier: screenshots/ holds ${shots.length} images (3 to 4, the first by name the cover)`);
    if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max 4)`);
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > DOSSIER_CAPS.screenshots.max_bytes) found.push(`dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(DOSSIER_CAPS.screenshots.max_bytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(join(shotsDir, name), 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isPng = head[0] === 0x89 && head[1] === 0x50;
      const isJpeg = head[0] === 0xff && head[1] === 0xd8;
      if (!isPng && !isJpeg) found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
    }
  } catch {
    found.push('dossier: screenshots/ is missing or cannot be read');
  }
  return found;
}
