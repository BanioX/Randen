// Proves the colour pairs of the design system (docs/design.md): reads the tokens from
// apps/web/src/index.css, light and dark, and checks every pair against its WCAG minimum.
// Usage: node scripts/check-contrast.mjs   (exit code 1 if a pair fails)
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../apps/web/src/index.css', import.meta.url), 'utf8');

/** `--color-name: #hex;` declarations of one block. */
function tokens(block) {
  const map = new Map();
  for (const [, name, value] of block.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    map.set(name, value.toLowerCase());
  }
  return map;
}

const themeBlock = /@theme\s*\{([\s\S]*?)\n\}/.exec(css)?.[1];
const darkBlock = /prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\n\s{2}\}/.exec(
  css,
)?.[1];
if (themeBlock === undefined || darkBlock === undefined) {
  console.error('Could not find the @theme block or the dark :root block in index.css');
  process.exit(1);
}
const light = tokens(themeBlock);
const dark = new Map([...light, ...tokens(darkBlock)]);
/** Text colours the dark block sets on classes instead of tokens. */
const darkText = { accent: '#5aa2ff', today: '#c4c9d1', ok: '#81d39f', danger: '#fd9376' };
for (const value of Object.values(darkText)) {
  if (!css.includes(value)) {
    console.error(`Dark text colour ${value} is not in index.css any more: update this script`);
    process.exit(1);
  }
}

function luminance(hex) {
  const channel = (index) => {
    const value = Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
}

function ratio(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const WHITE = '#ffffff';
const failures = [];
let checked = 0;

function check(mode, label, foreground, background, minimum) {
  if (foreground === undefined || background === undefined) {
    failures.push(`${mode}  ${label}: token missing`);
    return;
  }
  checked += 1;
  const value = ratio(foreground, background);
  const line = `${mode.padEnd(5)} ${label.padEnd(44)} ${value.toFixed(2).padStart(6)}  (min ${minimum})`;
  if (value < minimum) {
    failures.push(line);
  }
  process.stdout.write(`${value < minimum ? 'FAIL ' : 'ok   '}${line}\n`);
}

/** Hue in degrees (0 to 360) of a colour, to tell two colours apart by more than lightness. */
function hue(hex) {
  const [r, g, b] = [0, 1, 2].map(
    (index) => Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255,
  );
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  if (delta === 0) return 0;
  const raw =
    max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return (raw * 60 + 360) % 360;
}

for (const [mode, t, text] of [
  [
    'light',
    light,
    {
      accent: light.get('accent-700'),
      ok: light.get('ok'),
      danger: light.get('danger'),
      today: light.get('today'),
    },
  ],
  // Blue and «heute» are set in their light text colours on the dark ground, as the `.text-*`
  // rules do in index.css.
  ['dark', dark, darkText],
]) {
  const surfaces = ['ground', 'surface', 'surface-muted'];
  for (const surface of surfaces) {
    check(mode, `ink on ${surface}`, t.get('ink'), t.get(surface), 7);
    check(mode, `ink-muted on ${surface}`, t.get('ink-muted'), t.get(surface), 4.5);
    check(mode, `accent text on ${surface}`, text.accent, t.get(surface), 4.5);
    check(mode, `danger text on ${surface}`, text.danger, t.get(surface), 4.5);
    check(mode, `today text on ${surface}`, text.today, t.get(surface), 4.5);
    check(mode, `ok text on ${surface}`, text.ok, t.get(surface), 4.5);
    check(mode, `focus ring (ring) on ${surface}`, t.get('ring'), t.get(surface), 3);
    check(mode, `line-strong on ${surface}`, t.get('line-strong'), t.get(surface), 3);
  }
  // Fills with white text. The brand blue carries white at 4.5:1 (small text included).
  check(mode, 'white on accent-500 (button)', WHITE, t.get('accent-500'), 4.5);
  check(mode, 'white on accent-600 (hover)', WHITE, t.get('accent-600'), 4.5);
  check(mode, 'white on accent-800 (pressed)', WHITE, t.get('accent-800'), 7);
  check(mode, 'white on danger (button)', WHITE, t.get('danger'), 4.5);
  check(mode, 'white on today (solid, due today)', WHITE, t.get('today'), 4.5);
  check(mode, 'white on ok (button)', WHITE, t.get('ok'), 4.5);
  check(mode, 'white on night (sidebar, dark card)', WHITE, t.get('night'), 7);
  check(mode, 'silver on night', t.get('silver'), t.get('night'), 7);
  check(mode, 'mist on night', t.get('mist'), t.get('night'), 4.5);
  check(mode, 'accent-400 text on night', t.get('accent-400'), t.get('night'), 4.5);
  check(mode, 'night on silver (the Erfassen button)', t.get('night'), t.get('silver'), 7);
  check(mode, 'accent-500 pill on night (active entry)', t.get('accent-500'), t.get('night'), 3);
  check(mode, 'white on onyx', WHITE, t.get('onyx'), 7);
  // Tints with their text.
  check(mode, 'accent text on accent-50 (tip card)', text.accent, t.get('accent-50'), 4.5);
  check(mode, 'accent text on accent-100 (active tab)', text.accent, t.get('accent-100'), 4.5);
  check(mode, 'ink on accent-50', t.get('ink'), t.get('accent-50'), 7);
  check(mode, 'ok text on ok-bg', text.ok, t.get('ok-bg'), 4.5);
  check(mode, 'soon on soon-bg', t.get('soon'), t.get('soon-bg'), 4.5);
  check(mode, 'danger text on danger-bg (expired)', text.danger, t.get('danger-bg'), 4.5);
  check(mode, 'today text on today-bg (due today)', text.today, t.get('today-bg'), 4.5);
  for (const area of ['cold', 'frozen', 'dry', 'bar']) {
    check(mode, `${area} on ${area}-bg`, t.get(area), t.get(`${area}-bg`), 4.5);
    check(mode, `${area} on surface`, t.get(area), t.get('surface'), 4.5);
  }
  check(mode, 'soon on surface', t.get('soon'), t.get('surface'), 4.5);
  // The dot of «heute» stands beside its words: a graphic, 3:1 against the card.
  check(mode, 'today dot on surface', t.get('today'), t.get('surface'), 3);
  // Chart marks are graphics: 3:1 against the card they sit on.
  for (let index = 1; index <= 6; index += 1) {
    check(mode, `chart-${index} on surface`, t.get(`chart-${index}`), t.get('surface'), 3);
  }
  // Blue is what you tap, red is what is wrong: told apart by hue, not only by lightness.
  const apart = Math.abs(hue(t.get('danger')) - hue(t.get('accent-500')));
  const hueGap = Math.min(apart, 360 - apart);
  checked += 1;
  const hueLine = `${mode.padEnd(5)} ${'danger vs accent-500 (hue apart, degrees)'.padEnd(44)} ${hueGap.toFixed(0).padStart(6)}  (min 90)`;
  if (hueGap < 90) failures.push(hueLine);
  process.stdout.write(`${hueGap < 90 ? 'FAIL ' : 'ok   '}${hueLine}\n`);
}

process.stdout.write(`\n${checked} pairs checked, ${failures.length} failed.\n`);
if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}
