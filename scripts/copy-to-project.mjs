#!/usr/bin/env node
/* Copies the token files into your project, and tells you later when a copy is out of date.

   node scripts/copy-to-project.mjs ../my-site/css            copy
   node scripts/copy-to-project.mjs ../my-site/css --check    compare, change nothing
   node scripts/copy-to-project.mjs ../my-site/css --force    replace copies you edited */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FILES = ['brand-tokens.css', 'accessibility.css'];
const STAMP = /^\/\* theme-designer copy · (\d{4}-\d{2}-\d{2}) · ([0-9a-f]{12}) \*\/\n/;
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const folder = args.find(arg => !arg.startsWith('--'));
const check = args.includes('--check');
const force = args.includes('--force');

if (!folder || args.some(arg => arg.startsWith('--') && !['--check', '--force'].includes(arg))) {
  console.error('Usage: node scripts/copy-to-project.mjs <your css folder> [--check | --force]');
  process.exit(2);
}

const read = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const fingerprint = text => createHash('sha256').update(text).digest('hex').slice(0, 12);
const target = resolve(folder);
if (target === join(root, 'tokens')) {
  console.error('Choose a folder in your own project. This one holds the originals.');
  process.exit(2);
}

function stateOf(file, source) {
  if (!existsSync(file)) return 'missing';
  const copy = read(file);
  const stamp = copy.match(STAMP);
  if (!stamp) return 'yours';
  if (fingerprint(copy.slice(stamp[0].length)) !== stamp[2]) return 'edited';
  return stamp[2] === fingerprint(source) ? 'current' : 'outdated';
}

const meaning = {
  missing: 'not copied yet',
  current: 'up to date',
  outdated: 'out of date: the original has changed',
  edited: 'edited in your project',
  yours: 'a file of your own with the same name',
};

let attention = 0;
for (const name of FILES) {
  const source = read(join(root, 'tokens', name));
  const file = join(target, name);
  const state = stateOf(file, source);
  if (check) {
    if (state !== 'current') attention++;
    console.log(`${name}: ${meaning[state]}`);
  } else if (state === 'current') {
    console.log(`${name}: already up to date`);
  } else if ((state === 'edited' || state === 'yours') && !force) {
    attention++;
    console.log(`${name}: kept, because it is ${meaning[state]}. Use --force to replace it.`);
  } else {
    mkdirSync(target, { recursive: true });
    const today = new Date().toISOString().slice(0, 10);
    writeFileSync(file, `/* theme-designer copy · ${today} · ${fingerprint(source)} */\n${source}`);
    console.log(`${name}: copied`);
  }
}
process.exit(attention ? 1 : 0);
