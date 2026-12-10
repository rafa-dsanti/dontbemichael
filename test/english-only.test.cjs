'use strict';

// The app is English only (owner, 2026-11-11). The strings stay in en.json and
// reach the UI through t(), but there is no other locale, no language picker,
// no right to left layout and no Arabic terminal mode. These checks keep a
// half removed language path from coming back.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function sourceFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...sourceFiles(p));
    else if (/\.(tsx?|cjs|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

test('en.json and pt-BR.json are the shipped locales', () => {
  assert.deepEqual(fs.readdirSync(path.join(root, 'src/renderer/src/i18n/locales')).sort(), ['en.json', 'pt-BR.json']);
});

test('i18n loads pt-BR and English, defaults to pt-BR, and reads no OS locale', () => {
  const src = read('src/renderer/src/i18n/index.ts').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.match(src, /resources:\s*\{\s*'pt-BR':\s*\{\s*translation:\s*ptBR\s*\},\s*en:\s*\{\s*translation:\s*en\s*\}\s*\},/);
  assert.match(src, /lng:\s*initialLanguage,/);
  assert.match(src, /supportedLngs:\s*\['pt-BR',\s*'en'\],/);
  assert.doesNotMatch(src, /navigator/);
  assert.match(src, /export const LANGUAGES/);
  assert.match(src, /export function setLanguage/);
  assert.doesNotMatch(src, /export function (isRtlLanguage|directionFor)/);
});

test('no right to left or Arabic terminal path is left in the app', () => {
  // Value: protects=the left to right path is the only one; fails_when=a component, style or terminal setting branches on a right to left language again; why_new=owner 2026-11-11; seam=source scan
  for (const f of ['src/renderer/src/i18n/useDirection.ts', 'src/renderer/src/terminal/arabicSetting.ts', 'src/renderer/src/terminal/arabicJoiner.ts', 'src/renderer/src/terminal/arabicSpacingFix.ts']) {
    assert.equal(fs.existsSync(path.join(root, f)), false, `${f} is back`);
  }
  const hits = [];
  for (const f of sourceFiles('src')) {
    const s = read(f);
    if (/\buseRtl\b|\bisRtlLanguage\b|\buseDirectionSync\b|arabicSetting|isArabicTerminalEnabled|SHOW_LANGUAGE_PICKER|\[dir="rtl"\]|cth-bidi/.test(s)) hits.push(f);
  }
  assert.deepEqual(hits, []);
});
