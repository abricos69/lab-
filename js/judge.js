// Перевірка розв'язків через публічні онлайн-компілятори.
// Основний — Compiler Explorer (https://godbolt.org): він відповідає за ~1 с і кешує
// однакові запити. Запасний — Wandbox (https://wandbox.org), якщо перший недоступний.
//
// Щоб не компілювати код окремо для кожного тесту, до програми студента додається
// окремий файл harness.cpp. Його глобальний конструктор виконується ще до main():
// для кожного тесту він робить fork(), дочірній процес перенаправляє stdin/stdout
// у тимчасові файли й повертається у звичайний main(), а батьківський чекає,
// вимірює час і пам'ять та друкує результати у службовому форматі.
window.Judge = (() => {
  'use strict';

  const COMPILER_LABEL = 'GCC 13.2 · C++17';
  const FLAGS = ['-O2', '-std=gnu++17', '-pipe', '-fdiagnostics-color=never'];
  const DEBUG_FLAGS = ['-O0', '-std=gnu++17', '-fdiagnostics-color=never'];
  const TIME_LIMIT = 2; // секунди на тест

  // Як на LeetCode, студент пише лише функцію: заголовки, допоміжні типи і main() додаються
  // до його коду приховано. Директиви #line зберігають номери рядків у повідомленнях компілятора.
  const IMPLICIT_HEADERS = [
    'iostream', 'string', 'vector', 'algorithm', 'cmath', 'cstdio', 'map', 'set',
    'sstream', 'cctype', 'climits', 'utility', 'iterator', 'numeric', 'stack', 'queue',
  ];

  function assemble(prelude, code, driver) {
    return `#line 1 "prelude.h"\n${prelude}\n#line 1 "solution.cpp"\n${code}\n#line 1 "main.cpp"\n${driver}\n`;
  }
  const REQUEST_TIMEOUT = 90_000;

  const REC = '\x1e', SEP = '\x1d', END = '\x1f';

  // Байти рядка як C-літерал (вісімкові escape-послідовності безпечні для будь-яких даних)
  function cString(str) {
    const bytes = new TextEncoder().encode(str);
    let out = '"';
    let col = 0;
    for (const b of bytes) {
      let piece;
      if (b === 0x22) piece = '\\"';
      else if (b === 0x5c) piece = '\\\\';
      else if (b >= 0x20 && b < 0x7f && b !== 0x3f) piece = String.fromCharCode(b); // '?' — через триграфи
      else piece = '\\' + b.toString(8).padStart(3, '0');
      out += piece;
      col += piece.length;
      if (col > 100) {
        out += '"\n"';
        col = 0;
      }
    }
    return out + '"';
  }

  function harness(inputs, caps) {
    const list = inputs.map(cString).join(',\n');
    return `// harness: запуск тестів в окремих процесах
#include <cstdio>
#include <cstring>
#include <string>
#include <ctime>
#include <csignal>
#include <unistd.h>
#include <sys/wait.h>
#include <sys/resource.h>
#include <sys/time.h>
namespace {
const char* const LABPP_TESTS[] = {
${list}
};
const unsigned LABPP_CAPS[] = { ${caps.join(', ')} }; // скільки байтів виводу повертати з кожного тесту
const int LABPP_N = sizeof(LABPP_TESTS) / sizeof(*LABPP_TESTS);
void put(const std::string& s) {
  size_t o = 0;
  while (o < s.size()) { ssize_t k = write(1, s.data() + o, s.size() - o); if (k <= 0) break; o += k; }
}
std::string slurp(FILE* f, size_t cap, bool& cut) {
  std::string s; char buf[8192]; size_t k; fflush(f); rewind(f); cut = false;
  while ((k = fread(buf, 1, sizeof buf, f)) > 0) {
    if (s.size() + k > cap) { s.append(buf, cap - s.size()); cut = true; break; }
    s.append(buf, k);
  }
  return s;
}
__attribute__((constructor(101))) void labpp_judge() {
  bool stop = false;
  for (int i = 0; i < LABPP_N; i++) {
    if (stop) { put("\\036" + std::to_string(i) + " K 0 0 0\\n\\035\\037"); continue; }
    FILE* in = tmpfile(); FILE* out = tmpfile(); FILE* err = tmpfile();
    fputs(LABPP_TESTS[i], in); fflush(in); rewind(in);
    timespec t0, t1; clock_gettime(CLOCK_MONOTONIC, &t0);
    pid_t pid = fork();
    if (pid == 0) {
      dup2(fileno(in), 0); dup2(fileno(out), 1); dup2(fileno(err), 2);
      rlimit fs = {4 << 20, 4 << 20}; setrlimit(RLIMIT_FSIZE, &fs);
      rlimit cpu = {${TIME_LIMIT}, ${TIME_LIMIT + 1}}; setrlimit(RLIMIT_CPU, &cpu);
      rlimit as = {1024ul << 20, 1024ul << 20}; setrlimit(RLIMIT_AS, &as);
      itimerval tv = {{0, 0}, {${TIME_LIMIT}, 500000}}; setitimer(ITIMER_REAL, &tv, nullptr);
      return; // далі виконується звичайна програма студента
    }
    int st = 0; rusage ru; memset(&ru, 0, sizeof ru);
    wait4(pid, &st, 0, &ru);
    clock_gettime(CLOCK_MONOTONIC, &t1);
    long ms = (t1.tv_sec - t0.tv_sec) * 1000 + (t1.tv_nsec - t0.tv_nsec) / 1000000;
    bool cutOut, cutErr;
    std::string o = slurp(out, LABPP_CAPS[i], cutOut), e = slurp(err, 2048, cutErr);
    fclose(in); fclose(out); fclose(err);
    std::string kind; int code;
    if (WIFEXITED(st)) { kind = "E"; code = WEXITSTATUS(st); }
    else { kind = "S"; code = WTERMSIG(st); if (code == SIGALRM || code == SIGXCPU || code == SIGKILL) stop = true; }
    put("\\036" + std::to_string(i) + " " + kind + " " + std::to_string(code) + " " + std::to_string(ms) + " " +
        std::to_string(ru.ru_maxrss) + (cutOut ? " T" : "") + "\\n" + o + "\\035" + e + "\\037");
  }
  _exit(0);
}
}
`;
  }

  const SIGNALS = {
    6: ['SIGABRT', 'аварійне завершення (abort, необроблений виняток, порушення assert)'],
    7: ['SIGBUS', 'помилка доступу до пам’яті'],
    8: ['SIGFPE', 'арифметична помилка — найчастіше цілочисельне ділення на нуль'],
    9: ['SIGKILL', 'процес примусово завершено'],
    11: ['SIGSEGV', 'звернення до недопустимої пам’яті: вихід за межі масиву, нульовий покажчик або переповнення стека рекурсії'],
    14: ['SIGALRM', 'перевищено ліміт часу'],
    24: ['SIGXCPU', 'перевищено ліміт процесорного часу'],
    25: ['SIGXFSZ', 'перевищено ліміт виводу'],
  };

  function parseRuns(text, n) {
    const runs = [];
    let pos = 0;
    while (true) {
      const a = text.indexOf(REC, pos);
      if (a < 0) break;
      const nl = text.indexOf('\n', a);
      const e = text.indexOf(END, nl);
      if (nl < 0 || e < 0) break;
      const [idx, kind, code, ms, kb, flag] = text.slice(a + 1, nl).split(' ');
      const body = text.slice(nl + 1, e);
      const s = body.indexOf(SEP);
      const r = {
        index: +idx,
        stdout: s >= 0 ? body.slice(0, s) : body,
        stderr: s >= 0 ? body.slice(s + 1) : '',
        timeMs: +ms,
        memKb: +kb,
        truncated: flag === 'T',
      };
      if (kind === 'K') r.status = 'skipped';
      else if (kind === 'E') {
        r.exitCode = +code;
        r.status = +code === 0 ? 'ok' : 're';
      } else {
        const sig = +code;
        r.signal = sig;
        r.status = sig === 14 || sig === 24 || sig === 9 ? 'tle' : sig === 25 ? 'ole' : 're';
      }
      runs[r.index] = r;
      pos = e + 1;
    }
    for (let i = 0; i < n; i++) if (!runs[i]) runs[i] = { index: i, status: 'lost', stdout: '', stderr: '' };
    return runs;
  }

  function cleanCompilerOutput(s) {
    return s
      .replace(/\x1b\[[0-9;]*[mK]/g, '')
      .replace(/prog\.cc|<source>|example\.cpp/g, 'solution.cpp')
      .trim();
  }

  // Діагностика g++ у формат маркерів редактора
  function parseDiagnostics(msg) {
    const out = [];
    const re = /^solution\.cpp:(\d+):(\d+):\s+(fatal error|error|warning|note):\s+(.*)$/gm;
    let m;
    while ((m = re.exec(msg))) out.push({ line: +m[1], col: +m[2], severity: m[3].includes('error') ? 'error' : m[3], message: m[4] });
    return out;
  }

  class ServiceError extends Error {
    constructor(message, retryable) {
      super(message);
      this.retryable = retryable;
    }
  }

  async function post(url, body, signal) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT);
    if (signal) signal.addEventListener('abort', () => ctrl.abort());
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      if (res.status === 429) throw new ServiceError('сервер тимчасово обмежив кількість запитів', true);
      if (!res.ok) throw new ServiceError(`сервер повернув помилку ${res.status}`, true);
      return await res.json();
    } catch (e) {
      if (e instanceof ServiceError) throw e;
      throw new ServiceError(e.name === 'AbortError' ? 'сервер не відповів вчасно' : 'немає з’єднання з сервером', true);
    } finally {
      clearTimeout(timer);
    }
  }

  // Кожен сервіс повертає { program, compilerOutput, failed, note } у спільному форматі
  const SERVICES = [
    {
      name: 'godbolt.org',
      async run(code, harnessCode, signal) {
        const data = await post(
          'https://godbolt.org/api/compiler/g132/compile',
          {
            source: code,
            files: [{ filename: 'harness.cpp', contents: harnessCode }],
            lang: 'c++',
            allowStoreCodeDebug: false,
            options: {
              userArguments: [...FLAGS, 'harness.cpp'].join(' '),
              executeParameters: { args: [], stdin: '' },
              compilerOptions: { executorRequest: true, skipAsm: true },
              filters: { execute: true },
              tools: [],
              libraries: [],
            },
          },
          signal
        );
        const text = (arr) => (arr || []).map((x) => x.text).join('\n');
        const build = data.buildResult || {};
        return {
          program: text(data.stdout),
          compilerOutput: text(build.stderr) || (build.code ? text(data.stderr) : ''),
          failed: build.code !== undefined && build.code !== 0,
          note: `код ${data.code}. ${text(data.stderr).slice(0, 500)}`,
        };
      },
      // один запуск без тестового каркасу — для налагодження
      async once(code, stdin, signal) {
        const data = await post(
          'https://godbolt.org/api/compiler/g132/compile',
          {
            source: code,
            lang: 'c++',
            allowStoreCodeDebug: false,
            options: {
              userArguments: DEBUG_FLAGS.join(' '),
              executeParameters: { args: [], stdin },
              compilerOptions: { executorRequest: true, skipAsm: true },
              filters: { execute: true },
              tools: [],
              libraries: [],
            },
          },
          signal
        );
        const text = (arr) => (arr || []).map((x) => x.text).join('\n');
        const build = data.buildResult || {};
        return {
          failed: build.code !== undefined && build.code !== 0,
          compilerOutput: text(build.stderr),
          stdout: text(data.stdout),
          stderr: text(data.stderr),
          exitCode: data.code,
          timedOut: !!data.timedOut,
        };
      },
    },
    {
      name: 'wandbox.org',
      async run(code, harnessCode, signal) {
        const data = await post(
          'https://wandbox.org/api/compile.json',
          {
            compiler: 'gcc-13.2.0',
            code,
            codes: [{ file: 'harness.cpp', code: harnessCode }],
            options: '',
            'compiler-option-raw': [...FLAGS, 'harness.cpp'].join('\n'),
            save: false,
          },
          signal
        );
        const compilerOutput = data.compiler_error || data.compiler_message || '';
        return {
          program: data.program_output || '',
          compilerOutput,
          failed: !(data.program_output || '').includes(REC) && /error/i.test(compilerOutput),
          note: `${data.signal ? 'сигнал ' + data.signal : 'код ' + data.status}. ${(data.program_error || '').slice(0, 500)}`,
        };
      },
      async once(code, stdin, signal) {
        const data = await post(
          'https://wandbox.org/api/compile.json',
          { compiler: 'gcc-13.2.0', code, stdin, options: '', 'compiler-option-raw': DEBUG_FLAGS.join('\n'), save: false },
          signal
        );
        const compilerOutput = data.compiler_error || '';
        const ran = 'program_output' in data || 'program_error' in data;
        return {
          failed: !ran && /error/i.test(compilerOutput),
          compilerOutput,
          stdout: data.program_output || '',
          stderr: data.program_error || '',
          exitCode: data.signal ? -1 : +data.status,
          timedOut: /Killed|SIGKILL/.test(data.signal || ''),
        };
      },
    },
  ];
  let preferred = 0; // після збою основного сервісу деякий час одразу йдемо на запасний

  // Однаковий код з однаковими тестами не відправляємо вдруге
  const cache = new Map();
  const CACHE_SIZE = 40;

  // Godbolt повертає не більше 32 КБ виводу, тому тести діляться на пакети,
  // які компілюються й виконуються паралельно
  const CHUNK_BUDGET = 28_000;

  function planChunks(inputs, expected) {
    const caps = inputs.map((_, i) =>
      expected && expected[i] != null
        ? Math.round(expected[i].length * 1.1) + 512
        : Math.max(1024, Math.floor(CHUNK_BUDGET / inputs.length) - 64)
    );
    const chunks = [];
    let cur = null, used = 0;
    inputs.forEach((_, i) => {
      const cost = caps[i] + 64;
      if (!cur || used + cost > CHUNK_BUDGET) {
        cur = [];
        chunks.push(cur);
        used = 0;
      }
      cur.push(i);
      used += cost;
    });
    return chunks.map((idx) => ({ idx, inputs: idx.map((i) => inputs[i]), caps: idx.map((i) => caps[i]) }));
  }

  async function runChunk(code, chunk, signal, only) {
    const harnessCode = harness(chunk.inputs, chunk.caps);
    const errors = [];
    for (let k = 0; k < SERVICES.length; k++) {
      const idx = (preferred + k) % SERVICES.length;
      const service = SERVICES[idx];
      if (only && service.name !== only) continue;
      let raw;
      try {
        raw = await service.run(code, harnessCode, signal);
      } catch (e) {
        errors.push(`${service.name}: ${e.message}`);
        if (idx === 0) {
          preferred = 1;
          setTimeout(() => (preferred = 0), 60_000);
        }
        continue;
      }
      const compilerOutput = cleanCompilerOutput(raw.compilerOutput);
      const base = { compilerOutput, diagnostics: parseDiagnostics(compilerOutput), service: service.name };
      if (raw.failed) return { ...base, compileError: true, runs: [] };
      // програма не дійшла до тестів: наприклад, впала під час ініціалізації глобальних змінних
      if (!raw.program.includes(REC)) throw new Error(`Програма завершилась до запуску тестів (${raw.note.trim()})`);
      return { ...base, compileError: false, runs: parseRuns(raw.program, chunk.inputs.length) };
    }
    const err = new Error(`Не вдалося зв’язатися із сервером компіляції. ${errors.join('; ')}. Спробуйте ще раз за хвилину.`);
    err.code = 'unavailable';
    throw err;
  }

  /**
   * Компілює code і запускає його на кожному з inputs.
   * expected — очікувані відповіді, якщо відомі: за ними визначається, скільки виводу повертати.
   * only — назва сервісу, якщо потрібно перевірити саме його.
   * Повертає { compileError, compilerOutput, diagnostics, runs[], service, cached }.
   */
  async function execute(code, inputs, { signal, only, expected } = {}) {
    const key = code + '\u0000' + inputs.join('\u0001');
    if (cache.has(key)) {
      const hit = cache.get(key);
      cache.delete(key);
      cache.set(key, hit);
      return { ...hit, cached: true };
    }
    const chunks = planChunks(inputs, expected);
    const parts = await Promise.all(chunks.map((c) => runChunk(code, c, signal, only)));
    let result = parts.find((r) => r.compileError);
    if (!result) {
      const runs = [];
      parts.forEach((part, c) => part.runs.forEach((run, k) => (runs[chunks[c].idx[k]] = { ...run, index: chunks[c].idx[k] })));
      result = { ...parts[0], runs, service: [...new Set(parts.map((p) => p.service))].join(', ') };
    }
    cache.set(key, result);
    if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value);
    return result;
  }

  /**
   * Один запуск програми з заданим stdin (без тестового каркасу) — для налагоджувача.
   * Повертає { compileError, compilerOutput, diagnostics, stdout, stderr, exitCode, timedOut, service }.
   */
  async function runOnce(code, stdin, { signal, only } = {}) {
    const errors = [];
    for (let k = 0; k < SERVICES.length; k++) {
      const idx = (preferred + k) % SERVICES.length;
      const service = SERVICES[idx];
      if (only && service.name !== only) continue;
      let raw;
      try {
        raw = await service.once(code, stdin, signal);
      } catch (e) {
        errors.push(`${service.name}: ${e.message}`);
        continue;
      }
      const compilerOutput = cleanCompilerOutput(raw.compilerOutput);
      return {
        compileError: raw.failed,
        compilerOutput,
        diagnostics: parseDiagnostics(compilerOutput),
        stdout: raw.stdout,
        stderr: raw.stderr,
        exitCode: raw.exitCode,
        timedOut: raw.timedOut,
        service: service.name,
      };
    }
    const err = new Error(`Не вдалося зв’язатися із сервером компіляції. ${errors.join('; ')}. Спробуйте ще раз за хвилину.`);
    err.code = 'unavailable';
    throw err;
  }

  // --- Порівняння відповідей ---
  const NUM = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;

  function compare(expected, actual, mode = 'tokens', eps = 1e-6) {
    if (mode === 'lines') {
      const norm = (s) => {
        const lines = s.replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, ''));
        while (lines.length && lines[lines.length - 1] === '') lines.pop();
        return lines;
      };
      const a = norm(expected), b = norm(actual);
      return a.length === b.length && a.every((l, i) => l === b[i]);
    }
    const a = expected.trim().split(/\s+/).filter(Boolean);
    const b = actual.trim().split(/\s+/).filter(Boolean);
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] === b[i]) continue;
      if (mode === 'float' && NUM.test(a[i]) && NUM.test(b[i])) {
        const x = parseFloat(a[i]), y = parseFloat(b[i]);
        if (Math.abs(x - y) <= eps * Math.max(1, Math.abs(x)) + 1e-12) continue;
      }
      return false;
    }
    return true;
  }

  function describeRun(r) {
    if (r.status === 're') {
      if (r.signal) {
        const [name, text] = SIGNALS[r.signal] || [`сигнал ${r.signal}`, ''];
        return `${name}${text ? ': ' + text : ''}`;
      }
      return `програма завершилась з кодом ${r.exitCode} (очікується 0)`;
    }
    if (r.status === 'tle') return `програма працювала довше ${TIME_LIMIT} с`;
    if (r.status === 'ole') return 'програма вивела забагато даних';
    if (r.status === 'lost') return 'тест не виконано: сервер обірвав виконання (загальний ліміт часу або обсягу виводу)';
    return '';
  }

  return { execute, runOnce, assemble, compare, describeRun, IMPLICIT_HEADERS, COMPILER_LABEL, TIME_LIMIT };
})();
