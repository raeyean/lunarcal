// Rebuilds the subset Noto Serif TC fonts in assets/fonts.
//
//   npm run build:fonts        (needs hb-subset: `brew install harfbuzz`)
//
// The full fonts are about 10 MB each, so the app ships only the characters it
// can show: every character in the app and shared package sources, plus every
// character lunar-javascript can return. Anything else, such as a Saved Date
// label the user typed, falls back to the system font. Run this again after
// adding text with new characters.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FONT_PACKAGE = '@expo-google-fonts/noto-serif-tc@0.4.5';
const WEIGHTS = ['400Regular', '700Bold', '900Black'];
const SOURCES = ['App.tsx', 'src', 'packages/shared/src', 'node_modules/lunar-javascript/lunar.js'];

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'assets/fonts');

function filesIn(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((name) => filesIn(join(path, name)));
}

const chars = new Set();
// Printable ASCII and Latin-1, for dates, ranges and Latin labels.
for (let c = 0x20; c <= 0xff; c++) if (c < 0x7f || c > 0xa0) chars.add(String.fromCodePoint(c));
for (const source of SOURCES) {
  for (const file of filesIn(join(root, source))) {
    for (const char of readFileSync(file, 'utf8')) if (char > '\u00ff') chars.add(char);
  }
}

const tmp = mkdtempSync(join(tmpdir(), 'lunarcal-fonts-'));
try {
  const tarball = execFileSync('npm', ['pack', FONT_PACKAGE, '--silent'], { cwd: tmp, encoding: 'utf8' }).trim();
  execFileSync('tar', ['xzf', tarball], { cwd: tmp });
  const textFile = join(tmp, 'chars.txt');
  writeFileSync(textFile, [...chars].join(''));
  for (const weight of WEIGHTS) {
    const target = join(out, `NotoSerifTC_${weight}.ttf`);
    execFileSync('hb-subset', [
      join(tmp, 'package', weight, `NotoSerifTC_${weight}.ttf`),
      `--text-file=${textFile}`,
      `--output-file=${target}`,
    ]);
    console.log(`${target}  ${Math.round(statSync(target).size / 1024)} KB`);
  }
  copyFileSync(join(tmp, 'package/LICENSE_FONT'), join(out, 'OFL.txt'));
  console.log(`${chars.size} characters`);
} finally {
  rmSync(tmp, { recursive: true });
}
