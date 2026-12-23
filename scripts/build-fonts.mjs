// Rebuilds the subset fonts in assets/fonts.
//
//   npm run build:fonts        (needs hb-subset: `brew install harfbuzz`)
//
// The full Noto Serif TC fonts are about 10 MB each, so the app ships only the
// characters it can show: every character in the app and shared package sources, plus every
// character lunar-javascript can return. Anything else, such as a Saved Date
// label the user typed, falls back to the system font. Run this again after
// adding text with new characters. Outfit and Inter (the 簡約 style) have no Chinese
// characters, so they keep only Latin ones.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FAMILIES = [
  { package: '@expo-google-fonts/noto-serif-tc@0.4.5', name: 'NotoSerifTC', weights: ['400Regular', '700Bold', '900Black'], license: 'OFL.txt' },
  { package: '@expo-google-fonts/outfit@0.4.3', name: 'Outfit', weights: ['700Bold', '800ExtraBold'], license: 'OFL-Outfit.txt', latinOnly: true },
  { package: '@expo-google-fonts/inter@0.4.3', name: 'Inter', weights: ['500Medium', '600SemiBold'], license: 'OFL-Inter.txt', latinOnly: true },
];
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
// Dashes, quotes, dots and arrows, which the Latin fonts have too.
for (const char of '–—‘’“”·•…←→‹›') chars.add(char);
const latin = [...chars].join('');
for (const source of SOURCES) {
  for (const file of filesIn(join(root, source))) {
    for (const char of readFileSync(file, 'utf8')) if (char > '\u00ff') chars.add(char);
  }
}

const tmp = mkdtempSync(join(tmpdir(), 'lunarcal-fonts-'));
try {
  const textFile = join(tmp, 'chars.txt');
  for (const family of FAMILIES) {
    const dir = join(tmp, family.name);
    mkdirSync(dir);
    const tarball = execFileSync('npm', ['pack', family.package, '--silent'], { cwd: dir, encoding: 'utf8' }).trim();
    execFileSync('tar', ['xzf', tarball], { cwd: dir });
    writeFileSync(textFile, family.latinOnly ? latin : [...chars].join(''));
    for (const weight of family.weights) {
      const file = `${family.name}_${weight}.ttf`;
      const target = join(out, file);
      execFileSync('hb-subset', [
        join(dir, 'package', weight, file),
        `--text-file=${textFile}`,
        `--output-file=${target}`,
      ]);
      console.log(`${target}  ${Math.round(statSync(target).size / 1024)} KB`);
    }
    copyFileSync(join(dir, 'package/LICENSE_FONT'), join(out, family.license));
  }
  console.log(`${chars.size} characters`);
} finally {
  rmSync(tmp, { recursive: true });
}
