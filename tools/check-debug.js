#!/usr/bin/env node
// Перевіряє налагоджувач: розмічає еталонний розв'язок кожної задачі, компілює локальним g++,
// запускає на першому прикладі й перевіряє, що вивід не змінився, а запис кроків розбирається.
// Потрібен tree-sitter для Node:  npm i --no-save --ignore-scripts web-tree-sitter@0.22.6 tree-sitter-cpp@0.23.4
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const TMP = path.join(os.tmpdir(), 'labpp-debug');
const CXX = process.env.CXX || 'g++';
fs.mkdirSync(TMP, { recursive: true });

// web-tree-sitter підключаємо до появи глобального window, інакше він вирішить, що працює в браузері
const TS = require('web-tree-sitter');
global.window = global;
require(path.join(ROOT, 'js', 'data.js'));
require(path.join(ROOT, 'js', 'judge.js'));
require(path.join(ROOT, 'js', 'debugger.js'));

const only = new Set(process.argv.slice(2));

(async () => {
  const savedWindow = global.window;
  delete global.window;
  await TS.init();
  global.window = savedWindow;
  const parser = new TS();
  parser.setLanguage(await TS.Language.load(require.resolve('tree-sitter-cpp/tree-sitter-cpp.wasm')));
  window.Debugger.setParser(parser);

  let failed = 0;
  for (const p of window.PROBLEMS) {
    if (only.size && !only.has(p.id)) continue;
    const { program } = await window.Debugger.prepare(p.prelude, p.solution, p.driver, window.Judge.assemble);
    const src = path.join(TMP, `${p.id}.cpp`);
    const exe = path.join(TMP, `${p.id}${process.platform === 'win32' ? '.exe' : ''}`);
    fs.writeFileSync(src, program);
    const cc = spawnSync(CXX, ['-O0', '-std=gnu++17', '-o', exe, src], { encoding: 'utf8' });
    if (cc.status !== 0) {
      failed++;
      console.log(`✗ ${p.id}: не компілюється\n${cc.stderr.split('\n').slice(0, 12).join('\n')}`);
      continue;
    }
    const ex = p.examples[0];
    const r = spawnSync(exe, [], { input: ex.input, encoding: 'utf8', timeout: 20000, maxBuffer: 16 << 20 });
    const trace = window.Debugger.parseTrace(r.stderr.replace(/\r/g, ''));
    const out = r.stdout.replace(/\r\n/g, '\n');
    const sameOutput = trace.truncated || window.Judge.compare(ex.output, out, p.checker, p.eps);
    const last = trace.steps[trace.steps.length - 1];
    if (!sameOutput || !trace.steps.length || r.status !== 0) {
      failed++;
      console.log(`✗ ${p.id}: код ${r.status}, кроків ${trace.steps.length}, вивід ${sameOutput ? 'збігся' : 'НЕ збігся'}`);
      continue;
    }
    const vars = last.stack[0].vars.map(([n, v]) => `${n}=${v.length > 40 ? v.slice(0, 40) + '…' : v}`).join(', ');
    console.log(
      `✓ ${p.id.padEnd(32)} ${String(trace.steps.length).padStart(4)} кроків${trace.truncated ? ' (ліміт)' : ''}, ` +
        `stderr ${String(r.stderr.length).padStart(5)} Б, глибина ≤${Math.max(...trace.steps.map((s) => s.depth))}  ` +
        `[р.${last.line} ${last.stack[0].name}: ${vars}]`.slice(0, 110)
    );
  }
  console.log(failed ? `\nПроблем: ${failed}` : '\nНалагоджувач працює для всіх задач.');
  process.exit(failed ? 1 : 0);
})();
