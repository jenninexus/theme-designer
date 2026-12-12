#!/usr/bin/env node
/* Checks that brand colors are readable on their own backgrounds.

   node scripts/check-contrast.mjs                  your tokens and the six examples
   node scripts/check-contrast.mjs my-brand.json    a downloaded palette
   node scripts/check-contrast.mjs my-brand.css     a copied token file

   4.5:1 is the WCAG AA minimum for normal text. */
import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import '../contrast.js';

const MINIMUM = 4.5;
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const isHex = value => /^#[0-9a-f]{6}$/i.test(value ?? '');

function cssThemes(source) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const block = selector => {
    const body = css.match(new RegExp(selector + '\\s*\\{([^}]*)\\}'))?.[1] ?? '';
    return Object.fromEntries([...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
  };
  const dark = block(':root');
  const light = block('\\[data-theme="light"\\]');
  const roles = ['text', 'dim', 'primary', 'secondary', 'accent', 'accent-2'];
  const theme = tokens => {
    const colors = Object.fromEntries(roles.map(role => [role, tokens['--brand-' + role]]));
    colors.bright = tokens['--bright'];
    return { colors, backgrounds: { background: tokens['--brand-bg'], 'second background': tokens['--brand-bg-2'] } };
  };
  return { dark: theme(dark), ...(Object.keys(light).length && { light: theme({ ...dark, ...light }) }) };
}

function jsonThemes(tokens) {
  return Object.fromEntries(['light', 'dark'].filter(mode => tokens?.[mode]).map(mode => {
    const { '--bg': background, ...rest } = tokens[mode];
    const colors = Object.fromEntries(Object.entries(rest).map(([name, value]) => [name.replace(/^--/, ''), value]));
    return [mode, { colors, backgrounds: { background } }];
  }));
}

let checked = 0;
let failed = 0;
function report(name, themes) {
  for (const [mode, { colors, backgrounds }] of Object.entries(themes)) {
    let lowest = Infinity;
    const problems = [];
    for (const [role, color] of Object.entries(colors)) {
      for (const [surface, background] of Object.entries(backgrounds)) {
        if (!isHex(color) || !isHex(background)) continue;
        const ratio = contrastRatio(color, background);
        checked++;
        lowest = Math.min(lowest, ratio);
        if (ratio < MINIMUM) problems.push(`  ${role} ${color} on ${surface} ${background}: ${ratio.toFixed(2)}:1`);
      }
    }
    if (lowest === Infinity) continue;
    failed += problems.length;
    console.log(`${problems.length ? 'FIX ' : 'ok  '}${name}, ${mode}: lowest ${lowest.toFixed(2)}:1`);
    if (problems.length) console.log(problems.join('\n'));
  }
}

function checkFile(file) {
  const source = readFileSync(file, 'utf8');
  const name = relative(process.cwd(), file) || file;
  report(name, file.endsWith('.json') ? jsonThemes(JSON.parse(source).tokens) : cssThemes(source));
}

const files = process.argv.slice(2);
if (files.length) files.forEach(checkFile);
else {
  checkFile(join(root, 'tokens/brand-tokens.css'));
  const examples = vm.runInNewContext(readFileSync(join(root, 'palettes/brand-examples.js'), 'utf8') + '\nbrandExamples');
  for (const { palette, tokens } of examples) report(palette, jsonThemes(tokens));
}

if (!checked) {
  console.error('No six-digit hex colors found to check.');
  process.exit(2);
}
console.log(failed ? `\n${failed} color pairs are below ${MINIMUM}:1.` : `\nAll ${checked} color pairs reach ${MINIMUM}:1.`);
process.exit(failed ? 1 : 0);
