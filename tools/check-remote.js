#!/usr/bin/env node
// Проганяє еталонні розв'язки через онлайн-компілятор тим самим кодом, що й браузер (js/judge.js),
// і перевіряє, що всі тести проходять. Запуск: npm run check  (або node tools/check-remote.js [id ...]).
// Змінна JUDGE_SERVICE=godbolt.org або wandbox.org перевіряє лише один сервіс.
const path = require('path');
const ROOT = path.join(__dirname, '..');

global.window = global;
require(path.join(ROOT, 'js', 'data.js'));
require(path.join(ROOT, 'js', 'judge.js'));

const only = new Set(process.argv.slice(2));
const problems = window.PROBLEMS.filter((p) => !only.size || only.has(p.id));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Сервіси обмежують частоту запитів: робимо паузу між задачами і повторюємо після збою
async function executeWithRetry(code, inputs, expected) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await window.Judge.execute(code, inputs, { expected, only: process.env.JUDGE_SERVICE });
    } catch (e) {
      if (e.code !== 'unavailable' || attempt >= 6) throw e;
      process.stdout.write(`  … сервери недоступні, чекаю ${30 * (attempt + 1)} с\n`);
      await sleep(30000 * (attempt + 1));
    }
  }
}

(async () => {
  let failed = 0;
  for (const [k, p] of problems.entries()) {
    if (k) await sleep(1500);
    const t0 = Date.now();
    try {
      const res = await executeWithRetry(window.Judge.assemble(p.prelude, p.solution, p.driver), p.tests.map((t) => t.input), p.tests.map((t) => t.output));
      if (res.compileError) throw new Error('помилка компіляції\n' + res.compilerOutput);
      const bad = res.runs
        .map((r, i) => ({ r, i }))
        .filter(({ r, i }) => r.status !== 'ok' || !window.Judge.compare(p.tests[i].output, r.stdout, p.checker, p.eps));
      const maxMs = Math.max(...res.runs.map((r) => r.timeMs || 0));
      if (bad.length) {
        failed++;
        const { r, i } = bad[0];
        console.log(`✗ ${p.id}: ${bad.length} тест(ів) не пройдено, перший #${i + 1} (${r.status}) ${window.Judge.describeRun(r)}`);
        console.log('  очікувалось:', JSON.stringify(p.tests[i].output.slice(0, 200)));
        console.log('  отримано:   ', JSON.stringify(r.stdout.slice(0, 200)));
      } else {
        console.log(`✓ ${p.id.padEnd(32)} ${String(p.tests.length).padStart(2)} тестів, макс. ${maxMs} мс, запит ${Date.now() - t0} мс (${res.service})`);
      }
    } catch (e) {
      failed++;
      console.log(`✗ ${p.id}: ${e.message}`);
    }
  }
  console.log(failed ? `\nНе пройдено: ${failed}` : `\nУсі ${problems.length} еталонів проходять на сервері.`);
  process.exit(failed ? 1 : 0);
})();
