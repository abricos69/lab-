#!/usr/bin/env node
// Збирає js/data.js: компілює еталонні розв'язки локальним g++, проганяє тести
// і записує очікувані відповіді. Запуск: npm run build  (або node tools/build.js [id ...])
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const CONTENT = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'js', 'data.js');
const CACHE = path.join(ROOT, '.cache');
const TMP = path.join(os.tmpdir(), 'labpp-build');
const CXX = process.env.CXX || 'g++';
const EXE = process.platform === 'win32' ? '.exe' : '';

global.window = global;
require(path.join(ROOT, 'js', 'judge.js')); // той самий спосіб складання програми, що й у браузері
const { assemble, IMPLICIT_HEADERS } = window.Judge;

const only = new Set(process.argv.slice(2));
fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.mkdirSync(TMP, { recursive: true });

const LABS = require(path.join(CONTENT, 'labs.js'));
const labFiles = fs
  .readdirSync(CONTENT)
  .filter((f) => /^lab\d+\.js$/.test(f))
  .sort((a, b) => parseInt(a.slice(3)) - parseInt(b.slice(3)));

const problems = [];
for (const f of labFiles) {
  const lab = parseInt(f.slice(3));
  for (const p of require(path.join(CONTENT, f))) problems.push({ lab, ...p });
}

const ids = new Set();
for (const p of problems) {
  if (ids.has(p.id)) fail(p, 'дубльований id');
  ids.add(p.id);
  for (const k of ['id', 'title', 'difficulty', 'statement', 'input', 'output', 'solution', 'tests'])
    if (!p[k]) fail(p, `немає поля ${k}`);
}

function fail(p, msg) {
  console.error(`\x1b[31m✗ ${p.id}: ${msg}\x1b[0m`);
  process.exit(1);
}

function normalizeInput(s) {
  s = s.replace(/\r\n/g, '\n');
  return s.endsWith('\n') ? s : s + '\n';
}

// Еталон — звичайна програма, розмічена так, як її побачить студент:
//   • усе до першої «видимої» функції — прихований пролог (заголовки, структури, готові допоміжні функції);
//   • починаючи з `int main(` — прихований драйвер (введення й виведення);
//   • між ними — код, який пише студент. Тіло функції обгорнуто в //{{ <заглушка> … //}}:
//     у заготовці воно стане «// ваш код» і заглушкою (напр. return 0;);
//     допоміжний код еталона обгорнуто в //[[ … //]] — у заготовку він не потрапляє.
const MARKER = /^\s*\/\/(\{\{|\}\}|\[\[|\]\])/;

function splitSolution(p) {
  const lines = p.solution.replace(/^\n/, '').replace(/\s+$/, '').split('\n');
  const mainAt = lines.findIndex((l) => /^int main\s*\(/.test(l));
  const firstBody = lines.findIndex((l) => l.trim().startsWith('//{{'));
  const firstHelper = lines.findIndex((l) => l.trim() === '//[[');
  if (mainAt < 0) fail(p, 'в еталоні немає int main(');
  if (firstBody < 0) fail(p, 'в еталоні немає маркера //{{ — не з чого зробити заготовку');
  let start;
  if (firstHelper >= 0 && firstHelper < firstBody) start = firstHelper;
  else {
    start = firstBody - 1; // рядок із сигнатурою; разом із коментарем над ним
    while (start > 0 && lines[start - 1].trim().startsWith('//')) start--;
  }
  const trim = (arr) => arr.join('\n').replace(/^\n+|\n+$/g, '');
  return {
    prelude: trim(lines.slice(0, start)),
    visible: trim(lines.slice(start, mainAt)),
    driver: trim(lines.slice(mainAt)),
  };
}

// Типи й готові функції з прологу показуються в заготовці коментарем — як ListNode на LeetCode
function preludeComment(prelude) {
  const out = [];
  let skipping = false;
  for (const line of prelude.split('\n')) {
    if (skipping) {
      if (line === '}') skipping = false;
      continue;
    }
    if (/^#include|^using namespace/.test(line)) continue;
    if (/\)\s*\{$/.test(line) && !/^struct/.test(line)) {
      out.push(line.replace(/\s*\{$/, ';'));
      skipping = true;
      continue;
    }
    out.push(line);
  }
  const body = out.join('\n').replace(/^\n+|\n+$/g, '').replace(/\n{3,}/g, '\n\n');
  if (!body) return '';
  return '/**\n * Вже оголошено:\n *\n' + body.split('\n').map((l) => (l ? ' * ' + l : ' *')).join('\n') + '\n */\n\n';
}

function makeStarter(p, visible) {
  const out = [];
  let mode = null;
  for (const line of visible.split('\n')) {
    const t = line.trim();
    if (t.startsWith('//{{')) {
      const indent = line.match(/^\s*/)[0];
      out.push(indent + '// ваш код');
      if (t.slice(4).trim()) out.push(indent + t.slice(4).trim());
      mode = 'body';
    } else if (t === '//[[') mode = 'drop';
    else if (t === '//}}' || t === '//]]') mode = null;
    else if (!mode) out.push(line);
  }
  if (mode) fail(p, 'незакритий маркер у еталоні');
  return out.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '') + '\n';
}

const cleanCode = (code) => code.split('\n').filter((l) => !MARKER.test(l)).join('\n');

// Сигнатури функцій, які має реалізувати студент (рядок перед маркером //{{)
function functionsToImplement(visible) {
  const lines = visible.split('\n');
  return lines
    .map((l, i) => (l.trim().startsWith('//{{') ? lines[i - 1].trim().replace(/\s*\{$/, '') : null))
    .filter(Boolean);
}

const plainText = (html) => html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').toLowerCase();

// Посилання на Вікіпедію; match — фраза в умові, яка стане посиланням
function wikiLinks(p) {
  const text = plainText([p.statement, p.input, p.output, p.note || ''].join(' '));
  return (p.wiki || []).map(({ page, match, lang = 'uk' }) => {
    if (match && !text.includes(match.toLowerCase())) fail(p, `фрази «${match}» для посилання немає в умові`);
    const [title, anchor] = page.split('#');
    const url = `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}${anchor ? '#' + encodeURIComponent(anchor.replace(/ /g, '_')) : ''}`;
    return { title, lang, url, match: match || null };
  });
}

function compile(p, name, src, args) {
  const file = path.join(TMP, `${p.id}.${name}.cpp`);
  fs.writeFileSync(file, src);
  return spawnSync(CXX, [...args, file], { encoding: 'utf8' });
}

function runProblem(p, parts) {
  const tests = p.tests.map((t) => (typeof t === 'string' ? { in: t } : t));
  // перевіряємо саме ту програму, яку збере браузер: пролог + код + драйвер
  const program = assemble(parts.prelude, cleanCode(parts.visible), parts.driver);
  const key = crypto.createHash('sha1').update(JSON.stringify([program, parts.starter, tests.map((t) => t.in)])).digest('hex');
  const cacheFile = path.join(CACHE, `${p.id}.json`);
  if (!only.size || !only.has(p.id)) {
    try {
      const c = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
      if (c.key === key) return { outputs: c.outputs, maxMs: c.maxMs, cached: true, tests };
    } catch {}
  }
  const exe = path.join(TMP, `${p.id}${EXE}`);
  const cc = compile(p, 'ref', program, ['-O2', '-std=c++17', '-Wall', '-o', exe]);
  if (cc.status !== 0) fail(p, 'еталон не компілюється:\n' + cc.stderr);
  if (cc.stderr.trim()) console.warn(`\x1b[33m! ${p.id}: попередження компілятора\n${cc.stderr}\x1b[0m`);
  // заготовка має компілюватися, щоб студент одразу міг натиснути «Запустити»
  const sc = compile(p, 'starter', assemble(parts.prelude, parts.starter, parts.driver), ['-fsyntax-only', '-std=c++17']);
  if (sc.status !== 0) fail(p, 'заготовка не компілюється:\n' + sc.stderr);
  const outputs = [];
  let maxMs = 0;
  tests.forEach((t, i) => {
    const t0 = Date.now();
    const r = spawnSync(exe, [], { input: normalizeInput(t.in), encoding: 'utf8', timeout: 20000, maxBuffer: 64 << 20 });
    maxMs = Math.max(maxMs, Date.now() - t0);
    if (r.error) fail(p, `тест ${i + 1}: ${r.error.message}`);
    if (r.status !== 0) fail(p, `тест ${i + 1}: код завершення ${r.status}\n${r.stderr}`);
    outputs.push(r.stdout.replace(/\r\n/g, '\n'));
  });
  fs.writeFileSync(cacheFile, JSON.stringify({ key, outputs, maxMs }));
  return { outputs, maxMs, cached: false, tests };
}

const implicitPrelude = IMPLICIT_HEADERS.map((h) => `#include <${h}>`).join('\n') + '\nusing namespace std;';
const tokens = (s) => s.trim().split(/\s+/).filter(Boolean).join(' ');
const result = [];
let totalTests = 0;
for (const p of problems) {
  const split = splitSolution(p);
  const parts = {
    prelude: implicitPrelude + '\n' + split.prelude.split('\n').filter((l) => !/^using namespace std;/.test(l)).join('\n'),
    visible: split.visible,
    driver: split.driver,
    starter: preludeComment(split.prelude) + makeStarter(p, split.visible),
  };
  const { outputs, maxMs, cached, tests } = runProblem(p, parts);
  tests.forEach((t, i) => {
    if (t.expect !== undefined && tokens(t.expect) !== tokens(outputs[i]))
      fail(p, `тест ${i + 1}: очікувалось «${tokens(t.expect)}», еталон дав «${tokens(outputs[i]).slice(0, 200)}»`);
    if (p.verify) {
      const err = p.verify(normalizeInput(t.in), outputs[i]);
      if (err) fail(p, `тест ${i + 1}: перевірка не пройдена: ${err}`);
    }
    if (outputs[i].length > 60000) fail(p, `тест ${i + 1}: завеликий вивід (${outputs[i].length} байт)`);
  });
  const nEx = p.examples ?? 2;
  totalTests += tests.length;
  result.push({
    id: p.id,
    lab: p.lab,
    variant: p.variant ?? null,
    title: p.title,
    difficulty: p.difficulty,
    tags: p.tags ?? [],
    statement: p.statement.trim(),
    input: p.input.trim(),
    output: p.output.trim(),
    constraints: p.constraints ?? [],
    note: p.note ? p.note.trim() : '',
    checker: p.checker ?? 'tokens',
    eps: p.eps ?? 1e-6,
    examples: tests.slice(0, nEx).map((t, i) => ({
      input: normalizeInput(t.in),
      output: outputs[i],
      explain: (p.explain ?? [])[i] ?? '',
    })),
    tests: tests.map((t, i) => ({ input: normalizeInput(t.in), output: outputs[i] })),
    prelude: parts.prelude,
    driver: parts.driver,
    starter: parts.starter,
    functions: functionsToImplement(split.visible),
    links: wikiLinks(p),
    solution: cleanCode(split.visible) + '\n', // те, що бачить студент у розборі
    program: cleanCode(p.solution.replace(/^\n/, '')), // повна програма з main()
    idea: (p.idea ?? '').trim(),
    complexity: p.complexity ?? '',
  });
  const tag = cached ? '\x1b[90m(кеш)\x1b[0m' : `${maxMs} мс`;
  console.log(`\x1b[32m✓\x1b[0m ${String(p.lab).padStart(2)} ${p.id.padEnd(28)} ${String(tests.length).padStart(2)} тестів  ${tag}`);
  if (maxMs > 1000) console.warn(`\x1b[33m! ${p.id}: еталон працює ${maxMs} мс — забагато для ліміту 2 с\x1b[0m`);
}

const banner = '// Згенеровано tools/build.js — не редагуйте вручну. Джерела задач у content/.\n';
fs.writeFileSync(
  OUT,
  banner + 'window.LABS = ' + JSON.stringify(LABS, null, 1) + ';\nwindow.PROBLEMS = ' + JSON.stringify(result) + ';\n'
);
console.log(`\nГотово: ${result.length} задач, ${totalTests} тестів → ${path.relative(ROOT, OUT)}`);
