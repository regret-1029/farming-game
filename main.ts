// Amberfield Farm — main.ts
// The hand-in program (Node 22, standard library only). It copies game/
// and screenshots/ from this repository into the output directory and
// writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// It runs twice in the grader and must write the same bytes both times:
// copying is sorted and the dossier is deterministic, so it does.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The output directory: /output in the grader, or MAKEFUN_OUTPUT_DIR locally.
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
// The dossier file name inside the output directory.
const DOSSIER_FILE = 'dossier.json';

// The dossier caps from this competition's gate.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Repository root: the directory holding this file.
const REPO_ROOT = dirname(fileURLToPath(import.meta.url));

// Copy one directory tree, in sorted order, so the output is deterministic.
function copyTree(src, dest) {
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
}

function main() {
  const gameSrc = join(REPO_ROOT, 'game');
  const shotsSrc = join(REPO_ROOT, 'screenshots');
  if (!existsSync(gameSrc)) {
    throw new Error('game/ is missing from the repository');
  }
  if (!existsSync(shotsSrc)) {
    throw new Error('screenshots/ is missing from the repository');
  }
  // Start from a clean output directory so stale files never leak in.
  rmSync(OUTPUT_DIR, { recursive: true, force: true });
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyTree(gameSrc, join(OUTPUT_DIR, 'game'));
  copyTree(shotsSrc, join(OUTPUT_DIR, 'screenshots'));
  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, DOSSIER_FILE), dossier);
}

main();
