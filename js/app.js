(() => {
  'use strict';

  const LABS = window.LABS;
  const PROBLEMS = window.PROBLEMS;
  const Judge = window.Judge;
  const byId = new Map(PROBLEMS.map((p) => [p.id, p]));
  const labById = new Map(LABS.map((l) => [l.id, l]));
  {
    const counters = {};
    for (const p of PROBLEMS) p.num = `${p.lab}.${(counters[p.lab] = (counters[p.lab] || 0) + 1)}`;
  }

  const DIFF = {
    easy: { label: 'Легка', plural: 'Легкі', rank: 0 },
    medium: { label: 'Середня', plural: 'Середні', rank: 1 },
    hard: { label: 'Складна', plural: 'Складні', rank: 2 },
  };

  // ===================== Утиліти =====================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmtKb = (kb) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} МБ` : `${kb} КБ`);
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  };

  function timeAgo(t) {
    const s = Math.round((Date.now() - t) / 1000);
    if (s < 45) return 'щойно';
    const m = Math.round(s / 60);
    if (m < 60) return `${m} хв тому`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} год тому`;
    return new Date(t).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  const ICONS = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    half: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
    circle: '<circle cx="12" cy="12" r="9"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
    cloud: '<path d="M12 13v8M8 17l4-4 4 4"/><path d="M20.4 16.5A5 5 0 0 0 18 7h-1.3A8 8 0 1 0 4 15.3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    terminal: '<path d="m4 17 6-6-6-6M12 19h8"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    testBox: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    sort: '<path d="m3 16 4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 19a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3"/>',
    memory: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    bug: '<path d="m8 2 1.9 1.9M16 2l-1.9 1.9M9 7.1V6a3 3 0 1 1 6 0v1.1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6M12 20v-9M6.5 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
    cont: '<path d="M6 4v16M10 4.5v15l11-7.5z"/>',
    stepOver: '<path d="M3 12a9 9 0 0 1 16.5-5"/><path d="M20 3v4.5h-4.5"/><circle cx="12" cy="18" r="2.5"/>',
    stepInto: '<path d="M12 3v11M7.5 9.5 12 14l4.5-4.5"/><circle cx="12" cy="19" r="2.5"/>',
    stepOut: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><circle cx="12" cy="19" r="2.5"/>',
    stepBack: '<path d="M21 12a9 9 0 0 0-16.5-5"/><path d="M4 3v4.5h4.5"/><circle cx="12" cy="18" r="2.5"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  };
  const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  async function copyText(text, msg = 'Скопійовано') {
    try {
      await navigator.clipboard.writeText(text);
      toast(msg);
    } catch {
      toast('Не вдалося скопіювати');
    }
  }

  // ===================== Сховище =====================
  const KEY = 'labpp:v1';
  const Store = {
    d: (() => {
      let d = {};
      try {
        d = JSON.parse(localStorage.getItem(KEY)) || {};
      } catch {}
      for (const k of ['solved', 'tried', 'peeked', 'code', 'subs', 'cases', 'bps']) d[k] = d[k] || {};
      // раніше студент бачив увесь файл з main(); тепер main() прихований — старі чернетки несумісні
      if (!d.hiddenMain) {
        for (const id of Object.keys(d.code)) if (/\bint\s+main\s*\(/.test(d.code[id])) delete d.code[id];
        for (const id of Object.keys(d.subs)) d.subs[id] = d.subs[id].filter((s) => !/\bint\s+main\s*\(/.test(s.code));
        d.hiddenMain = true;
      }
      return d;
    })(),
    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(this.d));
      } catch {}
    },
    status(id) {
      return this.d.solved[id] ? 'solved' : this.d.tried[id] ? 'tried' : 'new';
    },
    solvedCount(filter = () => true) {
      return PROBLEMS.filter((p) => filter(p) && this.d.solved[p.id]).length;
    },
  };

  // Задача дня — однакова для всіх у межах доби
  function dailyProblem() {
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    return PROBLEMS[(day * 7919) % PROBLEMS.length];
  }

  // ===================== Тема =====================
  function currentTheme() {
    const t = document.documentElement.dataset.theme;
    if (t) return t;
    return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  const monacoTheme = () => (currentTheme() === 'dark' ? 'lab-dark' : 'lab-light');
  function toggleTheme() {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    Store.d.theme = next;
    Store.save();
    if (window.monaco) window.monaco.editor.setTheme(monacoTheme());
    renderNavbar();
  }
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
    if (!document.documentElement.dataset.theme && window.monaco) window.monaco.editor.setTheme(monacoTheme());
  });

  // ===================== Редактор =====================
  const MONACO_BASE = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/';
  const EDITOR_FONT = "'JetBrains Mono', Menlo, Consolas, 'Courier New', monospace";
  let monacoPromise = null;

  function loadMonaco() {
    if (monacoPromise) return monacoPromise;
    monacoPromise = new Promise((resolve, reject) => {
      if (!window.require || !window.require.config) return reject(new Error('loader unavailable'));
      const timer = setTimeout(() => reject(new Error('timeout')), 20000);
      window.MonacoEnvironment = {
        getWorkerUrl: () =>
          'data:text/javascript;charset=utf-8,' +
          encodeURIComponent(`self.MonacoEnvironment={baseUrl:'${MONACO_BASE}'};importScripts('${MONACO_BASE}vs/base/worker/workerMain.js');`),
      };
      window.require.config({ paths: { vs: MONACO_BASE + 'vs' } });
      window.require(
        ['vs/editor/editor.main'],
        () => {
          clearTimeout(timer);
          defineThemes(window.monaco);
          // шрифт може довантажитись пізніше за редактор — тоді Monaco має переміряти ширину символів
          document.fonts?.ready.then(() => window.monaco.editor.remeasureFonts());
          resolve(window.monaco);
        },
        (err) => {
          clearTimeout(timer);
          reject(err);
        }
      );
    });
    return monacoPromise;
  }

  function defineThemes(monaco) {
    monaco.editor.defineTheme('lab-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', foreground: 'e8ebf0' },
        { token: 'comment', foreground: '5d6676', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'c4a7ff' },
        { token: 'number', foreground: 'ff9eb1' },
        { token: 'string', foreground: 'e6c487' },
        { token: 'type', foreground: '6fd6ea' },
        { token: 'delimiter', foreground: '8d96a7' },
      ],
      colors: {
        'editor.background': '#111419',
        'editorGutter.background': '#111419',
        'editor.lineHighlightBackground': '#ffffff08',
        'editor.lineHighlightBorder': '#00000000',
        'editorLineNumber.foreground': '#ffffff2e',
        'editorLineNumber.activeForeground': '#c5f23d',
        'editorCursor.foreground': '#c5f23d',
        'editorIndentGuide.background1': '#ffffff10',
        'editor.selectionBackground': '#c5f23d2e',
        'editor.inactiveSelectionBackground': '#c5f23d18',
        'scrollbarSlider.background': '#ffffff14',
        'editorWidget.background': '#161a21',
        'editorWidget.border': '#2f3542',
      },
    });
    monaco.editor.defineTheme('lab-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '8b93a1', fontStyle: 'italic' },
        { token: 'keyword', foreground: '7c3aed' },
        { token: 'number', foreground: 'be123c' },
        { token: 'string', foreground: 'a16207' },
        { token: 'type', foreground: '0e7490' },
      ],
      colors: {
        'editor.background': '#ffffff',
        'editor.lineHighlightBackground': '#0f131806',
        'editor.lineHighlightBorder': '#00000000',
        'editorLineNumber.foreground': '#0f131838',
        'editorLineNumber.activeForeground': '#4d7c0f',
        'editorCursor.foreground': '#4d7c0f',
        'editor.selectionBackground': '#a3e63540',
      },
    });
  }

  // Однаковий інтерфейс для Monaco та запасного textarea
  async function createEditor(host, value, { onChange, onCursor, onRun, onSubmit, breakpoints = [], onBreakpoints }) {
    try {
      const monaco = await loadMonaco();
      host.innerHTML = '';
      const ed = monaco.editor.create(host, {
        glyphMargin: true,
        value,
        language: 'cpp',
        theme: monacoTheme(),
        fontFamily: EDITOR_FONT,
        fontSize: 13,
        lineHeight: 20,
        tabSize: 4,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 8, bottom: 8 },
        renderLineHighlight: 'line',
        smoothScrolling: true,
        bracketPairColorization: { enabled: true },
        fixedOverflowWidgets: true,
        overviewRulerLanes: 0,
        lineNumbersMinChars: 3,
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
      });
      ed.onDidChangeModelContent(() => onChange(ed.getValue()));
      ed.onDidChangeCursorPosition((e) => onCursor(e.position.lineNumber, e.position.column));
      ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Quote, onRun);
      ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, onSubmit);

      // Точки зупинки: клік ліворуч від номера рядка. Декорації самі зсуваються під час редагування.
      const bpDecor = (line) => ({
        range: new monaco.Range(line, 1, line, 1),
        options: { glyphMarginClassName: 'bp-glyph', glyphMarginHoverMessage: { value: 'Точка зупинки' }, stickiness: 1 },
      });
      const bps = ed.createDecorationsCollection(breakpoints.map(bpDecor));
      const bpLines = () => [...new Set(bps.getRanges().map((r) => r.startLineNumber))].sort((a, b) => a - b);
      const hover = ed.createDecorationsCollection();
      const debugDecor = ed.createDecorationsCollection();
      const T = monaco.editor.MouseTargetType;
      ed.onMouseDown((e) => {
        if (e.target.type !== T.GUTTER_GLYPH_MARGIN && e.target.type !== T.GUTTER_LINE_NUMBERS) return;
        const line = e.target.position?.lineNumber;
        if (!line) return;
        const lines = bpLines();
        const next = lines.includes(line) ? lines.filter((l) => l !== line) : [...lines, line];
        bps.set(next.map(bpDecor));
        onBreakpoints?.(bpLines());
      });
      ed.onMouseMove((e) => {
        const line = e.target.type === T.GUTTER_GLYPH_MARGIN ? e.target.position?.lineNumber : null;
        hover.set(line && !bpLines().includes(line) ? [{ range: new monaco.Range(line, 1, line, 1), options: { glyphMarginClassName: 'bp-hover' } }] : []);
      });
      ed.onMouseLeave(() => hover.clear());
      ed.onDidChangeModelContent(() => onBreakpoints?.(bpLines()));

      return {
        canDebug: true,
        getValue: () => ed.getValue(),
        setValue: (v) => ed.setValue(v),
        focus: () => ed.focus(),
        breakpoints: bpLines,
        setReadOnly: (ro) => ed.updateOptions({ readOnly: ro, domReadOnly: ro }),
        // current — рядок, де зупинилось виконання; frame — рядок вибраного кадру стека (якщо інший)
        showDebug(current, frame) {
          const d = [];
          if (current)
            d.push({
              range: new monaco.Range(current, 1, current, 1),
              options: { isWholeLine: true, className: 'dbg-line', glyphMarginClassName: 'dbg-arrow', stickiness: 1 },
            });
          if (frame && frame !== current)
            d.push({ range: new monaco.Range(frame, 1, frame, 1), options: { isWholeLine: true, className: 'dbg-frame-line', stickiness: 1 } });
          debugDecor.set(d);
          if (frame || current) ed.revealLineInCenterIfOutsideViewport(frame || current);
        },
        setMarkers(diags) {
          monaco.editor.setModelMarkers(
            ed.getModel(),
            'gcc',
            diags
              .filter((d) => d.severity !== 'note')
              .map((d) => ({
                startLineNumber: d.line,
                startColumn: d.col,
                endLineNumber: d.line,
                endColumn: d.col + 1,
                message: d.message,
                severity: d.severity === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
              }))
          );
        },
        dispose: () => {
          ed.getModel()?.dispose();
          ed.dispose();
        },
      };
    } catch (e) {
      console.warn('Monaco недоступний, використовується простий редактор', e);
      host.innerHTML = '<textarea class="fallback-editor" spellcheck="false" autocapitalize="off"></textarea>';
      const ta = host.firstChild;
      ta.value = value;
      ta.addEventListener('input', () => onChange(ta.value));
      ta.addEventListener('keydown', (ev) => {
        if (ev.key === 'Tab') {
          ev.preventDefault();
          ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end');
          onChange(ta.value);
        }
      });
      return {
        canDebug: false,
        breakpoints: () => [],
        setReadOnly: (ro) => (ta.readOnly = ro),
        showDebug() {},
        getValue: () => ta.value,
        setValue: (v) => {
          ta.value = v;
          onChange(v);
        },
        focus: () => ta.focus(),
        setMarkers() {},
        dispose() {},
      };
    }
  }

  async function highlight(code) {
    try {
      const monaco = await loadMonaco();
      return await monaco.editor.colorize(code, 'cpp', { tabSize: 4 });
    } catch {
      return esc(code);
    }
  }

  // Повна програма: прихований пролог + код студента + прихований main()
  const fullProgram = (p, code) => Judge.assemble(p.prelude, code, p.driver);

  // ===================== Спливні меню =====================
  let popover = null;
  function closePopover() {
    if (popover) popover.remove();
    popover = null;
  }
  function openPopover(anchor, html, onClick) {
    const same = popover && popover.anchor === anchor;
    closePopover();
    if (same) return;
    popover = document.createElement('div');
    popover.className = 'popover';
    popover.anchor = anchor;
    popover.innerHTML = html;
    document.body.appendChild(popover);
    const r = anchor.getBoundingClientRect();
    popover.style.top = `${r.bottom + 6 + window.scrollY}px`;
    popover.style.left = `${Math.min(r.left, window.innerWidth - popover.offsetWidth - 12) + window.scrollX}px`;
    popover.addEventListener('click', (e) => {
      const item = e.target.closest('[data-v]');
      if (item) onClick(item.dataset.v, item);
    });
  }
  document.addEventListener('mousedown', (e) => {
    if (popover && !popover.contains(e.target) && !popover.anchor.contains(e.target)) closePopover();
  });

  // ===================== Верхня панель =====================
  let route = { name: 'home' };

  // Складність — шкала з трьох поділок і підпис
  const diffBadge = (p) =>
    `<span class="lvl ${p.difficulty}" title="Складність: ${DIFF[p.difficulty].label.toLowerCase()}"><i></i><i></i><i></i><span>${DIFF[p.difficulty].label}</span></span>`;

  function renderNavbar() {
    const solved = Store.solvedCount();
    const logo = `<a class="logo" href="#/" title="На головну"><span class="logo-mark">${icon('code')}</span><span class="logo-text">lab<b>++</b></span></a>`;
    const right = `
      <div class="nav-right">
        <span class="nav-progress" title="Розв’язано ${solved} з ${PROBLEMS.length}">
          <span class="np-bar"><i style="width:${(100 * solved) / PROBLEMS.length}%"></i></span><b>${solved}</b><span>/${PROBLEMS.length}</span>
        </span>
        <button class="icon-btn" id="themeBtn" title="Змінити тему">${icon(currentTheme() === 'dark' ? 'sun' : 'moon')}</button>
      </div>`;
    let html;
    if (route.name === 'problem') {
      const p = route.problem;
      const i = PROBLEMS.indexOf(p);
      const prev = PROBLEMS[i - 1], next = PROBLEMS[i + 1];
      const nav = (q, dir, title) =>
        q ? `<a class="icon-btn" href="#/p/${q.id}" title="${title}: ${esc(q.num)}. ${esc(q.title)}">${icon(dir)}</a>` : `<span class="icon-btn disabled">${icon(dir)}</span>`;
      html = `
        <div class="nav-left">
          ${logo}
          <span class="nav-sep"></span>
          <a class="crumb-lab" href="#/?lab=${p.lab}" title="${esc(labById.get(p.lab).title)}">Лаб. ${p.lab}</a>
          <span class="crumb-sep">/</span>
          <button class="crumb" id="paletteBtn" title="Усі задачі (Ctrl + K)"><span class="crumb-num">${esc(p.num)}</span><span class="crumb-title">${esc(p.title)}</span>${icon('down')}</button>
          <span class="nav-arrows">${nav(prev, 'left', 'Попередня')}${nav(next, 'right', 'Наступна')}</span>
        </div>
        <div class="nav-center">
          <button class="run-btn debug" id="debugBtn"></button>
          <button class="run-btn" id="runBtn"></button>
          <button class="run-btn submit" id="submitBtn"></button>
        </div>
        ${right}`;
    } else {
      html = `
        <div class="nav-left">${logo}</div>
        <div class="nav-center">
          <button class="cmd-btn" id="paletteBtn" title="Пошук задачі (Ctrl + K)">${icon('search')}<span>Перейти до задачі…</span><kbd>Ctrl K</kbd></button>
        </div>
        ${right}`;
    }
    const bar = $('#topbar');
    bar.className = `navbar ${route.name === 'problem' ? 'workspace-nav' : ''}`;
    bar.innerHTML = html;
    $('#themeBtn').onclick = toggleTheme;
    $('#paletteBtn').onclick = openPalette;
    if (route.name === 'problem') {
      $('#runBtn').onclick = runCases;
      $('#submitBtn').onclick = submit;
      $('#debugBtn').onclick = () => (view?.debug ? stopDebug() : startDebug());
      updateRunButtons();
    }
  }

  function goRandom(pool) {
    const fresh = pool.filter((p) => Store.status(p.id) !== 'solved');
    const list = fresh.length ? fresh : pool;
    location.hash = `#/p/${list[Math.floor(Math.random() * list.length)].id}`;
  }

  function statusIcon(id) {
    const s = Store.status(id);
    if (s === 'solved') return `<span class="st solved" title="Розв’язано">${icon('checkCircle')}</span>`;
    if (s === 'tried') return `<span class="st tried" title="Є спроби">${icon('half')}</span>`;
    return `<span class="st" title="Не розпочато">${icon('circle')}</span>`;
  }

  const haystack = (p) => `${p.num} ${p.title} ${p.tags.join(' ')} ${labById.get(p.lab).title}`.toLowerCase();

  // ===================== Головна: список задач =====================
  const filters = { q: '', diff: 'all', status: 'all', lab: 0, tags: new Set(), sort: 'num' };
  const SORTS = { num: 'За номером', 'diff-asc': 'Спершу легкі', 'diff-desc': 'Спершу складні', title: 'За назвою' };
  const STATUSES = { all: 'Усі статуси', new: 'Не розпочато', tried: 'Є спроби', solved: 'Розв’язано' };
  // усі теми, найчастіші — першими
  const TAGS = (() => {
    const counts = new Map();
    for (const p of PROBLEMS) for (const t of p.tags) counts.set(t, (counts.get(t) || 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'uk'));
  })();

  function renderHome(params) {
    filters.lab = +params.get('lab') || 0;
    $('#app').innerHTML = `
      <div class="home">
        <aside class="home-side" id="sideNav"></aside>
        <main class="home-main">
          <header class="hero" id="hero"></header>
          <section class="toolbar">
            <label class="search">${icon('search')}<input id="q" type="search" placeholder="Фільтр за назвою або темою" value="${esc(filters.q)}" autocomplete="off"></label>
            <div class="toolbar-controls" id="controls"></div>
          </section>
          <section class="tag-cloud" id="tags"></section>
          <section class="ptable">
            <div class="ptable-head"><span></span><span>№</span><span>Задача</span><span class="col-tags">Теми</span><span>Складність</span><span></span></div>
            <div id="list"></div>
            <div class="ptable-foot" id="listFoot"></div>
          </section>
          <p class="footer">
            Задачі складено за посібником «Основи мови програмування С++» (Іванов Є.О., Ліндер Я.М., Жереб К.А., КНУ ім. Т. Шевченка, 2020).
            Код компілюється на <a href="https://godbolt.org" target="_blank" rel="noopener">Compiler Explorer</a>
            (запасний сервер — <a href="https://wandbox.org" target="_blank" rel="noopener">Wandbox</a>); прогрес зберігається лише у вашому браузері.
            У розробці частково брав участь штучний інтелект.
          </p>
        </main>
      </div>`;
    renderSideNav();
    renderHero();
    renderControls();
    renderTags();
    renderList();
    $('#q').addEventListener('input', (e) => {
      filters.q = e.target.value;
      renderList();
    });
  }

  function setLab(id) {
    filters.lab = id;
    history.replaceState(null, '', id ? `#/?lab=${id}` : '#/');
    renderSideNav();
    renderHero();
    renderList();
  }

  function renderSideNav() {
    const link = (id, no, title, list) => {
      const done = list.filter((p) => Store.d.solved[p.id]).length;
      return `<a class="snav ${filters.lab === id ? 'on' : ''}" href="${id ? `#/?lab=${id}` : '#/'}" data-lab="${id}" title="${esc(title)}">
        <span class="snav-no">${no}</span><span class="snav-t">${esc(title)}</span><span class="snav-c">${done}/${list.length}</span>
        <i class="snav-bar"><b style="width:${(100 * done) / list.length}%"></b></i></a>`;
    };
    const diffRows = Object.entries(DIFF)
      .map(([k, d]) => {
        const total = PROBLEMS.filter((p) => p.difficulty === k).length;
        const done = Store.solvedCount((p) => p.difficulty === k);
        return `<div class="dstat ${k}"><span>${d.plural}</span><b>${done}<small>/${total}</small></b><i><b style="width:${(100 * done) / total}%"></b></i></div>`;
      })
      .join('');
    $('#sideNav').innerHTML = `
      <nav class="snav-list">
        ${link(0, '*', 'Усі задачі', PROBLEMS)}
        <div class="side-label">Лабораторні</div>
        ${LABS.map((l) => link(l.id, String(l.id).padStart(2, '0'), l.title, PROBLEMS.filter((p) => p.lab === l.id))).join('')}
      </nav>
      <section class="side-card">
        <div class="side-label">Прогрес</div>
        <div class="dstats">${diffRows}</div>
        <div class="side-label">Карта задач</div>
        <div class="pmap">${PROBLEMS.map((p) => `<a class="${Store.status(p.id)}" href="#/p/${p.id}" title="${esc(p.num)}. ${esc(p.title)}"></a>`).join('')}</div>
        <div class="pmap-legend"><span><i class="solved"></i>розв’язано</span><span><i class="tried"></i>є спроби</span><span><i></i>нові</span></div>
      </section>`;
    $$('.snav', $('#sideNav')).forEach(
      (a) =>
        (a.onclick = (e) => {
          e.preventDefault();
          setLab(filters.lab === +a.dataset.lab ? 0 : +a.dataset.lab);
        })
    );
  }

  function renderHero() {
    const lab = labById.get(filters.lab);
    const list = lab ? PROBLEMS.filter((p) => p.lab === lab.id) : PROBLEMS;
    const done = list.filter((p) => Store.d.solved[p.id]).length;
    const pct = Math.round((100 * done) / list.length);
    const stat = `
      <div class="hero-stat">
        <span class="hs-label">Розв’язано</span>
        <b>${done}<small>/${list.length}</small></b>
        <span class="hp-bar"><i style="width:${pct}%"></i></span>
        <span class="hs-pct">${pct}%</span>
      </div>`;
    const btn = (p, ic, label, cls = '') =>
      p
        ? `<a class="hbtn ${cls}" href="#/p/${p.id}" title="${esc(p.num)}. ${esc(p.title)}">${icon(ic)}<span>${label}</span><span class="hbtn-sub">${esc(p.num)} ${esc(p.title)}</span></a>`
        : '';
    if (lab) {
      const next = list.find((p) => !Store.d.solved[p.id]);
      $('#hero').innerHTML = `
        <div class="hero-main">
          <div class="kicker">Лабораторна ${String(lab.id).padStart(2, '0')}</div>
          <h1>${esc(lab.title)}</h1>
          <p class="lead">${esc(lab.short)}.</p>
          <div class="hero-actions">${btn(next, 'play', done ? 'Далі' : 'Почати', 'primary')}</div>
        </div>
        ${stat}`;
      return;
    }
    const last = byId.get(Store.d.last);
    const cont = last && !Store.d.solved[last.id] ? last : PROBLEMS.find((p) => !Store.d.solved[p.id]);
    $('#hero').innerHTML = `
      <div class="hero-main">
        <div class="kicker">Практикум C++</div>
        <h1>Задачі з лабораторних робіт</h1>
        <p class="lead">${PROBLEMS.length} задач із ${LABS.length} лабораторних з автоматичною перевіркою.</p>
        <div class="hero-actions">
          ${btn(cont, 'play', cont === last ? 'Продовжити' : done ? 'Далі' : 'Почати', 'primary')}
          ${btn(dailyProblem(), 'calendar', 'Задача дня')}
        </div>
      </div>
      ${stat}`;
  }

  function renderControls() {
    const seg = [['all', 'Усі'], ...Object.entries(DIFF).map(([k, d]) => [k, d.plural])]
      .map(([v, l]) => `<button class="${filters.diff === v ? 'on' : ''}" data-diff="${v}">${v === 'all' ? '' : `<i class="dot ${v}"></i>`}${l}</button>`)
      .join('');
    const c = $('#controls');
    c.innerHTML = `
      <div class="seg" role="group" aria-label="Складність">${seg}</div>
      <button class="tool-btn ${filters.status !== 'all' ? 'on' : ''}" id="statusBtn">${icon('filter')}<span>${STATUSES[filters.status]}</span>${icon('down', 'chev')}</button>
      <button class="tool-btn" id="sortBtn">${icon('sort')}<span>${SORTS[filters.sort]}</span>${icon('down', 'chev')}</button>
      <button class="tool-btn ${filters.tags.size ? 'on' : ''}" id="tagsBtn">${icon('tag')}<span>${esc(tagsLabel())}</span>${icon('down', 'chev')}</button>
      <button class="icon-btn" id="pickOne" title="Випадкова задача з відфільтрованих">${icon('shuffle')}</button>`;
    $$('[data-diff]', c).forEach(
      (b) =>
        (b.onclick = () => {
          filters.diff = b.dataset.diff;
          renderControls();
          renderList();
        })
    );
    const menu = (btn, title, options, key) =>
      (btn.onclick = (e) =>
        openPopover(
          e.currentTarget,
          `<div class="pop-title">${title}</div>` +
            Object.entries(options)
              .map(([v, l]) => `<button data-v="${v}" class="${filters[key] === v ? 'on' : ''}">${l}${filters[key] === v ? icon('check') : ''}</button>`)
              .join(''),
          (v) => {
            filters[key] = v;
            closePopover();
            renderControls();
            renderList();
          }
        ));
    menu($('#statusBtn'), 'Статус', STATUSES, 'status');
    menu($('#sortBtn'), 'Сортування', SORTS, 'sort');
    $('#tagsBtn').onclick = (e) => openTagMenu(e.currentTarget);
    $('#pickOne').onclick = () => {
      const items = filteredProblems();
      goRandom(items.length ? items : PROBLEMS);
    };
  }

  const tagsLabel = () => (!filters.tags.size ? 'Теми' : filters.tags.size === 1 ? [...filters.tags][0] : `Теми: ${filters.tags.size}`);

  function onTagsChanged() {
    const b = $('#tagsBtn');
    b.classList.toggle('on', filters.tags.size > 0);
    $('span', b).textContent = tagsLabel();
    renderTags();
    renderList();
  }

  // Список тем із пошуком; можна вибрати кілька — показуються задачі з будь-якою з них
  function openTagMenu(anchor) {
    let draw;
    openPopover(
      anchor,
      `<label class="pop-search">${icon('search')}<input placeholder="Пошук теми…" autocomplete="off" spellcheck="false"></label>
       <div class="pop-list"></div>
       <div class="pop-foot"><span class="pop-count"></span><span class="spacer"></span><button class="pop-clear" data-v="">Скинути</button></div>`,
      (v) => {
        if (!v) filters.tags.clear();
        else if (filters.tags.has(v)) filters.tags.delete(v);
        else filters.tags.add(v);
        draw();
        onTagsChanged();
      }
    );
    if (!popover) return; // повторний клік по кнопці закрив меню
    popover.classList.add('tag-menu');
    const input = $('input', popover);
    draw = () => {
      const q = input.value.trim().toLowerCase();
      const items = TAGS.filter(([t]) => !q || t.toLowerCase().includes(q));
      $('.pop-list', popover).innerHTML = items.length
        ? items
            .map(
              ([t, n]) =>
                `<button data-v="${esc(t)}" class="check-row ${filters.tags.has(t) ? 'on' : ''}"><i class="cb">${icon('check')}</i><span>${esc(t)}</span><small>${n}</small></button>`
            )
            .join('')
        : `<div class="pop-empty">Нічого не знайдено</div>`;
      $('.pop-count', popover).textContent = filters.tags.size ? `Вибрано: ${filters.tags.size}` : 'Усі теми';
      $('.pop-clear', popover).disabled = !filters.tags.size;
    };
    input.oninput = draw;
    input.onkeydown = (e) => {
      if (e.key === 'Enter') $('.check-row', popover)?.click();
    };
    draw();
    input.focus();
  }

  // Вибрані теми — чипи під панеллю фільтрів
  function renderTags() {
    const el = $('#tags');
    el.hidden = !filters.tags.size;
    el.innerHTML =
      [...filters.tags].map((t) => `<button class="tag on" data-tag="${esc(t)}" title="Прибрати тему">${esc(t)}${icon('x')}</button>`).join('') +
      `<button class="text-btn" data-tag="">Очистити</button>`;
    el.onclick = (e) => {
      const b = e.target.closest('[data-tag]');
      if (!b) return;
      if (b.dataset.tag) filters.tags.delete(b.dataset.tag);
      else filters.tags.clear();
      onTagsChanged();
    };
  }

  function filteredProblems() {
    const q = filters.q.trim().toLowerCase();
    const items = PROBLEMS.filter(
      (p) =>
        (!filters.lab || p.lab === filters.lab) &&
        (filters.diff === 'all' || p.difficulty === filters.diff) &&
        (filters.status === 'all' || Store.status(p.id) === filters.status) &&
        (!filters.tags.size || p.tags.some((t) => filters.tags.has(t))) &&
        (!q || haystack(p).includes(q))
    );
    const rank = (p) => DIFF[p.difficulty].rank;
    if (filters.sort === 'diff-asc') items.sort((a, b) => rank(a) - rank(b));
    if (filters.sort === 'diff-desc') items.sort((a, b) => rank(b) - rank(a));
    if (filters.sort === 'title') items.sort((a, b) => a.title.localeCompare(b.title, 'uk'));
    return items;
  }

  function problemRow(p, daily) {
    return `<a class="prow ${Store.status(p.id)}" href="#/p/${p.id}">
      ${statusIcon(p.id)}
      <span class="pnum">${esc(p.num)}</span>
      <span class="pmain"><span class="ptitle">${esc(p.title)}</span>${p === daily ? `<span class="badge">задача дня</span>` : ''}</span>
      <span class="ptags col-tags">${p.tags.slice(0, 2).map((t) => `<span>${esc(t)}</span>`).join('')}</span>
      ${diffBadge(p)}
      ${icon('right', 'go')}
    </a>`;
  }

  function renderList() {
    const items = filteredProblems();
    const daily = dailyProblem();
    let html = '';
    if (!items.length) html = `<div class="empty">Задач не знайдено. Спробуйте змінити фільтри.</div>`;
    else if (filters.sort === 'num' && !filters.lab) {
      // за номером — групуємо за лабораторними
      for (const l of LABS) {
        const group = items.filter((p) => p.lab === l.id);
        if (!group.length) continue;
        html += `<div class="pgroup"><span class="pg-no">${String(l.id).padStart(2, '0')}</span>${esc(l.title)}<span class="spacer"></span><span class="pg-c">${group.filter((p) => Store.d.solved[p.id]).length}/${group.length}</span></div>`;
        html += group.map((p) => problemRow(p, daily)).join('');
      }
    } else html = items.map((p) => problemRow(p, daily)).join('');
    $('#list').innerHTML = html;
    const solved = items.filter((p) => Store.d.solved[p.id]).length;
    $('#listFoot').innerHTML = `<span>Показано <b>${items.length}</b> з ${PROBLEMS.length}</span><span>розв’язано <b>${solved}</b></span>`;
  }

  // ===================== Швидкий перехід до задачі (Ctrl + K) =====================
  function closePalette() {
    $('#palette')?.remove();
  }

  function openPalette() {
    if ($('#palette')) return closePalette();
    closePopover();
    const cur = route.problem;
    const d = document.createElement('div');
    d.id = 'palette';
    d.className = 'palette-wrap';
    d.innerHTML = `
      <div class="palette-backdrop"></div>
      <div class="palette" role="dialog" aria-label="Перехід до задачі">
        <label class="palette-input">${icon('search')}<input id="palQ" placeholder="Назва, номер або тема задачі…" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></label>
        <div class="palette-list" id="palList"></div>
        <div class="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> вибір</span><span><kbd>Enter</kbd> відкрити</span><span class="spacer"></span><span>${Store.solvedCount()}/${PROBLEMS.length} розв’язано</span></div>
      </div>`;
    document.body.appendChild(d);
    const input = $('#palQ', d);
    const list = $('#palList', d);
    let items = [];
    let sel = 0;
    const draw = () => {
      let html = '';
      for (const l of LABS) {
        const group = items.filter((p) => p.lab === l.id);
        if (!group.length) continue;
        html += `<div class="pal-lab">Лаб. ${l.id} · ${esc(l.title)}</div>`;
        html += group
          .map((p) => {
            const k = items.indexOf(p);
            return `<a class="pal-row ${k === sel ? 'sel' : ''} ${p === cur ? 'cur' : ''}" data-k="${k}" href="#/p/${p.id}">${statusIcon(p.id)}<span class="pnum">${esc(p.num)}</span><span class="ptitle">${esc(p.title)}</span>${diffBadge(p)}</a>`;
          })
          .join('');
      }
      list.innerHTML = html || `<div class="empty">Нічого не знайдено</div>`;
      $('.pal-row.sel', list)?.scrollIntoView({ block: 'nearest' });
    };
    const filter = () => {
      const q = input.value.trim().toLowerCase();
      // порядок як у групах за лабораторними, щоб стрілки йшли згори донизу
      items = PROBLEMS.filter((p) => !q || haystack(p).includes(q)).sort((a, b) => a.lab - b.lab);
      sel = !q && cur ? items.indexOf(cur) : 0;
      draw();
    };
    input.oninput = filter;
    input.onkeydown = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!items.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        draw();
      } else if (e.key === 'Enter' && items[sel]) {
        e.preventDefault();
        closePalette();
        location.hash = `#/p/${items[sel].id}`;
      }
    };
    list.onmousemove = (e) => {
      const row = e.target.closest('.pal-row');
      if (row && +row.dataset.k !== sel) {
        $('.pal-row.sel', list)?.classList.remove('sel');
        row.classList.add('sel');
        sel = +row.dataset.k;
      }
    };
    list.onclick = (e) => e.target.closest('.pal-row') && closePalette();
    $('.palette-backdrop', d).onclick = closePalette;
    filter();
    input.focus();
  }

  // ===================== Сторінка задачі =====================
  let view = null; // стан відкритої задачі

  const exampleInputs = (p) => p.examples.map((e) => e.input);

  function renderProblem(p) {
    const saved = Store.d.cases[p.id];
    view = {
      p,
      editor: null,
      leftTab: 'desc',
      consoleTab: 'cases',
      cases: saved && saved.length ? saved.slice() : exampleInputs(p),
      activeCase: 0,
      busy: null,
      runResult: null,
      shownSub: null, // надсилання, відкрите в лівій панелі
      confirmPeek: false,
    };
    Store.d.last = p.id;
    Store.save();
    const layout = Store.d.layout || {};
    $('#app').innerHTML = `
      <div class="workspace" id="ws" style="${layout.left ? `--left-w:${layout.left}%;` : ''}${layout.console ? `--console-h:${layout.console}px;` : ''}">
        <section class="pane">
          <div class="pane-head" id="leftTabs"></div>
          <div class="pane-body" id="leftBody"></div>
        </section>
        <div class="gutter v" id="gutV"><i></i></div>
        <div class="right-col">
          <section class="pane">
            <div class="pane-head">
              <span class="ptab on">${icon('code')}solution.cpp</span>
              <span class="spacer"></span>
              <span class="lang-note" title="Доступна лише мова C++">${esc(Judge.COMPILER_LABEL)}</span>
              <button class="icon-btn sm" id="copyProgramBtn" title="Скопіювати повну програму з main() — щоб запустити у своїй IDE">${icon('download')}</button>
              <button class="icon-btn sm" id="resetBtn" title="Повернути початковий код">${icon('reset')}</button>
            </div>
            <div class="editor-host" id="editorHost"><div class="editor-loading">Завантаження редактора…</div></div>
            <div class="code-status"><span class="cs-save" id="saveState">Збережено</span><span class="spacer"></span><span class="cs-keys"><span><kbd>Ctrl '</kbd>запуск</span><span><kbd>Ctrl ↵</kbd>надіслати</span><span><kbd>F5</kbd>налагодження</span></span><span id="cursorPos">Рядок 1, стовпець 1</span></div>
          </section>
          <div class="gutter h" id="gutH"><i></i></div>
          <section class="pane console">
            <div class="pane-head" id="consoleHead"></div>
            <div class="console-body" id="consoleBody"></div>
          </section>
        </div>
      </div>`;

    renderLeft();
    renderConsole();
    setupGutters();

    $('#resetBtn').onclick = () => {
      if (!view.editor) return;
      if (!confirm('Повернути початковий код? Ваш поточний код буде втрачено.')) return;
      view.editor.setValue(p.starter);
      view.editor.setMarkers([]);
    };
    $('#copyProgramBtn').onclick = () => view.editor && copyText(fullProgram(p, view.editor.getValue()), 'Повну програму з main() скопійовано');

    const code = Store.d.code[p.id] ?? p.starter;
    const current = view;
    let saveTimer;
    createEditor($('#editorHost'), code, {
      onChange: (v) => {
        $('#saveState').textContent = 'Збереження…';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          if (v === p.starter) delete Store.d.code[p.id];
          else Store.d.code[p.id] = v;
          Store.save();
          const s = $('#saveState');
          if (s) s.textContent = 'Збережено';
        }, 400);
      },
      onCursor: (line, col) => {
        const el = $('#cursorPos');
        if (el) el.textContent = `Рядок ${line}, стовпець ${col}`;
      },
      onRun: () => runCases(),
      onSubmit: () => submit(),
      breakpoints: Store.d.bps[p.id] || [],
      onBreakpoints: (lines) => {
        if (lines.length) Store.d.bps[p.id] = lines;
        else delete Store.d.bps[p.id];
        Store.save();
        if (view && view.debug) renderDebug(); // «Продовжити» враховує нові точки зупинки
      },
    }).then((ed) => {
      if (view !== current) return ed.dispose(); // користувач уже пішов з цієї сторінки
      view.editor = ed;
    });
  }

  function leaveProblem() {
    if (view && view.editor) view.editor.dispose();
    closePalette();
    view = null;
  }

  function updateRunButtons() {
    const run = $('#runBtn'), sub = $('#submitBtn'), dbg = $('#debugBtn');
    if (!run || !view) return;
    run.disabled = sub.disabled = !!view.busy || !!view.debug;
    dbg.disabled = !!view.busy;
    dbg.classList.toggle('active', !!view.debug);
    dbg.title = view.debug ? 'Зупинити налагодження (Shift + F5)' : 'Налагодити на вибраному тестовому випадку (F5)';
    dbg.innerHTML = view.busy === 'debug' ? '<span class="spinner"></span><span>Запис</span>' : `${icon(view.debug ? 'stop' : 'bug')}<span>${view.debug ? 'Стоп' : 'Налагодити'}</span>`;
    run.innerHTML = view.busy === 'run' ? '<span class="spinner"></span><span>Запуск</span>' : `${icon('play')}<span>Запустити</span>`;
    sub.innerHTML = view.busy === 'submit' ? '<span class="spinner"></span><span>Перевірка</span>' : `${icon('cloud')}<span>Надіслати</span>`;
  }

  // ---- Ліва панель ----
  const VERDICT = {
    ac: { text: 'Прийнято', cls: 'ok' },
    wa: { text: 'Неправильна відповідь', cls: 'bad' },
    re: { text: 'Помилка виконання', cls: 'bad' },
    tle: { text: 'Перевищено ліміт часу', cls: 'bad' },
    ole: { text: 'Перевищено ліміт виводу', cls: 'bad' },
    ce: { text: 'Помилка компіляції', cls: 'bad' },
    lost: { text: 'Тест не виконано', cls: 'bad' },
    skipped: { text: 'Не запускався', cls: 'bad' },
    pending: { text: 'Перевірка…', cls: 'muted' },
    error: { text: 'Не вдалося перевірити', cls: 'bad' },
  };

  function renderLeft() {
    const { p } = view;
    const subs = Store.d.subs[p.id] || [];
    const unlocked = Store.d.solved[p.id] || Store.d.peeked[p.id];
    const tab = (id, ic, cls, label, extra = '') =>
      `<button class="ptab ${view.leftTab === id ? 'on' : ''}" data-ltab="${id}">${icon(ic, cls)}${label}${extra}</button>`;
    const sub = view.shownSub;
    $('#leftTabs').innerHTML =
      tab('desc', 'doc', '', 'Опис') +
      '<span class="tab-sep"></span>' +
      tab('editorial', 'book', '', 'Розбір', unlocked ? '' : icon('lock', 'lock')) +
      '<span class="tab-sep"></span>' +
      tab('subs', 'clock', '', 'Спроби', subs.length ? `<span class="count">${subs.length}</span>` : '') +
      (sub
        ? `<span class="tab-sep"></span><button class="ptab ${view.leftTab === 'result' ? 'on' : ''}" data-ltab="result">${icon('flask', VERDICT[sub.verdict].cls === 'ok' ? 'green' : VERDICT[sub.verdict].cls === 'muted' ? '' : 'red')}<span class="${VERDICT[sub.verdict].cls}">${VERDICT[sub.verdict].text}</span><span class="tab-x" id="closeResult">${icon('x')}</span></button>`
        : '');
    $$('[data-ltab]').forEach(
      (b) =>
        (b.onclick = (e) => {
          if (e.target.closest('#closeResult')) {
            view.shownSub = null;
            if (view.leftTab === 'result') view.leftTab = 'subs';
          } else view.leftTab = b.dataset.ltab;
          view.confirmPeek = false;
          renderLeft();
        })
    );
    const body = $('#leftBody');
    body.scrollTop = 0;
    if (view.leftTab === 'desc') {
      body.innerHTML = descriptionHtml(p);
      linkTerms($('.desc', body), p.links);
      bindDescription(body);
    } else if (view.leftTab === 'editorial') renderEditorial(body);
    else if (view.leftTab === 'result' && sub) renderSubmission(body, sub);
    else renderSubs(body);
  }

  function descriptionHtml(p) {
    const lab = labById.get(p.lab);
    const solved = Store.d.solved[p.id];
    const subs = Store.d.subs[p.id] || [];
    const accepted = subs.filter((s) => s.verdict === 'ac').length;
    const examples = p.examples
      .map(
        (e, i) => `
        <div class="example">
          <div class="ex-head"><span>Приклад ${i + 1}</span><button class="icon-btn sm" data-copy="${i}" title="Скопіювати вхідні дані">${icon('copy')}</button></div>
          <div class="ex-io">
            <div><div class="ex-label">Вхід</div><pre class="ex-val">${esc(e.input.replace(/\n$/, ''))}</pre></div>
            <div><div class="ex-label">Вихід</div><pre class="ex-val">${esc(e.output.replace(/\n$/, ''))}</pre></div>
          </div>
          ${e.explain ? `<div class="ex-explain"><b>Пояснення.</b> ${e.explain}</div>` : ''}
        </div>`
      )
      .join('');
    const similar = PROBLEMS.filter((q) => q.lab === p.lab && q !== p);
    const acc = (id, ic, title, content, open = false) =>
      `<details class="acc" id="acc-${id}" ${open ? 'open' : ''}><summary>${icon(ic)}<span>${title}</span>${icon('down', 'chev')}</summary><div class="acc-body">${content}</div></details>`;
    return `
      <article class="desc">
        <div class="desc-head">
          <h1><span class="h-num">${esc(p.num)}</span>${esc(p.title)}</h1>
          ${solved ? `<span class="solved-mark">Розв'язано ${icon('checkCircle')}</span>` : ''}
        </div>
        <div class="chips">
          <span class="chip">${diffBadge(p)}</span>
          <button class="chip" data-jump="tags">${icon('tag')}Теми</button>
          ${p.links.length ? `<button class="chip" data-jump="links">${icon('link')}Довідка</button>` : ''}
          ${p.note ? `<button class="chip" data-jump="hint">${icon('bulb')}Підказка</button>` : ''}
          <span class="chip ghost" title="${esc(lab.title)}">Лаб. ${p.lab}${p.variant ? ' · ' + esc(p.variant) : ''}</span>
        </div>
        <div class="prose">${p.statement}</div>
        ${
          p.functions.length
            ? `<p class="prose impl">Реалізуйте ${p.functions.length > 1 ? 'функції' : 'функцію'} ${p.functions.map((f) => `<code>${esc(f)}</code>`).join(' та ')}.</p>`
            : ''
        }
        <h3 class="sec-h">Вхідні дані</h3><div class="sec prose">${p.input}</div>
        <h3 class="sec-h">Вихідні дані</h3><div class="sec prose">${p.output}</div>
        <h3 class="sec-h">Приклади</h3>
        ${examples}
        <h3 class="sec-h">Обмеження</h3>
        <ul class="constraints">${p.constraints.map((c) => `<li>${c}</li>`).join('')}<li>ліміт часу — <code>${Judge.TIME_LIMIT} с</code> на тест</li>
          ${p.checker === 'float' ? `<li>дійсні числа порівнюються з точністю <code>${p.eps}</code></li>` : ''}</ul>
        <div class="stats-row">
          <div><span>Тестів</span><b>${p.tests.length}</b></div>
          <div><span>Ваших надсилань</span><b>${subs.length}</b></div>
          <div><span>Прийнятих</span><b>${accepted}</b></div>
        </div>
        <div class="accs">
          ${acc('tags', 'tag', 'Теми', `<div class="tag-list">${p.tags.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join('')}</div>`)}
          ${
            p.links.length
              ? acc(
                  'links',
                  'link',
                  'Довідка',
                  p.links
                    .map(
                      (l) => `<a class="wiki-line" href="${esc(l.url)}" target="_blank" rel="noopener"><span class="wiki-w">W</span><span>${esc(l.title)}</span><span class="wiki-lang">${l.lang === 'uk' ? 'Вікіпедія' : 'Wikipedia, англ.'}</span></a>`
                    )
                    .join('')
                )
              : ''
          }
          ${p.note ? acc('hint', 'bulb', 'Підказка', `<div class="prose">${p.note}</div>`) : ''}
          ${acc(
            'similar',
            'list',
            'Інші задачі лабораторної',
            similar
              .map((q) => `<a class="sim-line" href="#/p/${q.id}"><span class="pnum">${esc(q.num)}</span><span>${esc(q.title)}</span>${diffBadge(q)}</a>`)
              .join('')
          )}
        </div>
      </article>`;
  }

  function bindDescription(body) {
    const p = view.p;
    $$('[data-copy]', body).forEach((b) => (b.onclick = () => copyText(p.examples[+b.dataset.copy].input)));
    $$('[data-jump]', body).forEach(
      (b) =>
        (b.onclick = () => {
          const d = $(`#acc-${b.dataset.jump}`, body);
          if (!d) return;
          d.open = true;
          d.scrollIntoView({ behavior: 'smooth', block: 'center' });
        })
    );
  }

  // Перше входження кожного терміна в умові стає посиланням на Вікіпедію
  function linkTerms(root, links) {
    for (const l of links) {
      if (!l.match) continue;
      const needle = l.match.toLowerCase();
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) =>
          n.parentElement.closest('code, a, pre, h1, h3, .chips, .example, .accs, .impl, .stats-row') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
      });
      for (let node; (node = walker.nextNode()); ) {
        const i = node.data.toLowerCase().indexOf(needle);
        if (i < 0) continue;
        const target = node.splitText(i);
        target.splitText(needle.length);
        const a = document.createElement('a');
        a.className = 'wiki';
        a.href = l.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.title = `Вікіпедія: ${l.title}`;
        target.replaceWith(a);
        a.appendChild(target);
        break;
      }
    }
  }

  async function renderEditorial(body) {
    const { p } = view;
    const unlocked = Store.d.solved[p.id] || Store.d.peeked[p.id];
    if (!unlocked) {
      body.innerHTML = `
        <div class="locked">
          <div class="lock-ico">${icon('lock')}</div>
          <h3>Розбір відкриється після розв'язання</h3>
          <p>Надішліть розв'язок, який пройде всі тести, і тут з'явиться пояснення підходу та еталонний код. Спершу спробуйте самостійно — так задача принесе більше користі.</p>
          <button class="btn ${view.confirmPeek ? 'danger' : ''}" id="peekBtn">${view.confirmPeek ? 'Так, показати зараз' : 'Показати все одно'}</button>
        </div>`;
      $('#peekBtn').onclick = () => {
        if (!view.confirmPeek) {
          view.confirmPeek = true;
          renderEditorial(body);
          return;
        }
        Store.d.peeked[p.id] = Date.now();
        Store.save();
        renderLeft();
      };
      return;
    }
    const peekedOnly = !Store.d.solved[p.id];
    body.innerHTML = `
      <article class="desc editorial">
        <h2>Розбір</h2>
        ${peekedOnly ? `<p class="warn-line">Ви відкрили розбір до розв'язання задачі — спробуйте все одно написати власний розв'язок.</p>` : ''}
        <h3>Підхід</h3>
        <div class="prose">${p.idea || '—'}</div>
        ${p.complexity ? `<h3>Складність</h3><p class="prose"><code>${esc(p.complexity)}</code></p>` : ''}
        <h3>Реалізація</h3>
        <div class="code-card">
          <div class="code-card-head"><span class="ptab on">C++</span><span class="spacer"></span><button class="icon-btn sm" id="copySol" title="Копіювати">${icon('copy')}</button></div>
          <pre id="solCode">${esc(p.solution)}</pre>
        </div>
        <details class="acc" id="fullProg"><summary>${icon('code')}<span>Повна програма разом із main()</span>${icon('down', 'chev')}</summary>
          <div class="acc-body"><div class="code-card"><div class="code-card-head"><span class="ptab on">solution.cpp</span><span class="spacer"></span><button class="icon-btn sm" id="copyFull" title="Копіювати">${icon('copy')}</button></div><pre id="fullCode">${esc(p.program)}</pre></div></div>
        </details>
      </article>`;
    $('#copySol').onclick = () => copyText(p.solution);
    $('#copyFull').onclick = () => copyText(p.program);
    const [a, b] = await Promise.all([highlight(p.solution), highlight(p.program)]);
    if (!view || view.p !== p) return;
    if ($('#solCode')) $('#solCode').innerHTML = a;
    if ($('#fullCode')) $('#fullCode').innerHTML = b;
  }

  function renderSubs(body) {
    const subs = Store.d.subs[view.p.id] || [];
    if (!subs.length) {
      body.innerHTML = `<div class="empty-state">${icon('clock')}<p>Тут з'являться ваші надсилання.</p></div>`;
      return;
    }
    body.innerHTML = `
      <div class="subs-table">
        <div class="subs-row head"><span>Статус</span><span>Мова</span><span>Час</span><span>Пам'ять</span></div>
        ${subs
          .map(
            (s, i) => `
          <button class="subs-row" data-sub="${i}">
            <span><b class="${VERDICT[s.verdict].cls}">${VERDICT[s.verdict].text}</b><small>${timeAgo(s.t)}</small></span>
            <span><span class="lang-chip">C++</span></span>
            <span>${s.verdict === 'ce' || s.ms == null ? 'Н/Д' : `${icon('clock')}${s.ms} мс`}</span>
            <span>${s.kb ? `${icon('memory')}${fmtKb(s.kb)}` : 'Н/Д'}</span>
          </button>`
          )
          .join('')}
      </div>`;
    $$('[data-sub]', body).forEach(
      (b) =>
        (b.onclick = () => {
          view.shownSub = subs[+b.dataset.sub];
          view.leftTab = 'result';
          renderLeft();
        })
    );
  }

  async function renderSubmission(body, s) {
    const p = view.p;
    const v = VERDICT[s.verdict];
    if (s.verdict === 'pending') {
      body.innerHTML = `<div class="judging"><span class="spinner"></span>Перевірка на ${p.tests.length} тестах…</div>`;
      return;
    }
    if (s.verdict === 'error') {
      body.innerHTML = `<div class="sub-detail"><div class="sub-verdict"><h2 class="bad">${v.text}</h2></div><p class="warn-line">${esc(s.message)}</p></div>`;
      return;
    }
    let details = '';
    if (s.verdict === 'ce') {
      details = `<pre class="err-box">${esc(s.compilerOutput || '')}</pre>`;
    } else if (s.verdict === 'ac') {
      details = `
        <div class="perf">
          <div class="perf-card">${icon('clock')}<span>Час виконання</span><b>${s.ms} <small>мс</small></b></div>
          <div class="perf-card">${icon('memory')}<span>Пам'ять</span><b>${s.kb ? fmtKb(s.kb).replace(' ', ' <small>') + '</small>' : '—'}</b></div>
        </div>
        <div class="next-steps">
          <button class="btn" id="goEditorial">${icon('book')}Переглянути розбір</button>
          ${nextUnsolved(p) ? `<a class="btn" href="#/p/${nextUnsolved(p).id}">Наступна задача ${icon('right')}</a>` : ''}
        </div>`;
    } else if (s.fail) {
      const t = p.tests[s.fail.index];
      details = `
        ${s.fail.message ? `<pre class="err-box">${esc(s.fail.message)}</pre>` : ''}
        ${ioBlock('Вхід', t.input)}
        ${ioBlock('Вивід', s.fail.out, { compareTo: s.verdict === 'wa' ? t.output : null })}
        ${s.fail.err ? ioBlock('stderr', s.fail.err) : ''}
        ${ioBlock('Очікуваний вивід', t.output)}`;
    }
    body.innerHTML = `
      <div class="sub-detail">
        <div class="sub-verdict">
          <h2 class="${v.cls}">${v.text}</h2>
          ${s.verdict === 'ce' ? '' : `<span class="passed">Пройдено тестів: <b>${s.passed} / ${s.total}</b></span>`}
          <span class="when">${new Date(s.t).toLocaleString('uk-UA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        ${s.statuses ? `<div class="test-strip">${s.statuses.map((x, k) => `<i class="${x === 'ac' ? 'ok' : x === 'skipped' || x === 'lost' ? '' : 'bad'}" title="Тест ${k + 1}: ${VERDICT[x].text}"></i>`).join('')}</div>` : ''}
        ${details}
        <div class="code-card">
          <div class="code-card-head"><span>Код</span><span class="sep">|</span><span class="ptab on">C++</span><span class="spacer"></span>
            <button class="icon-btn sm" id="restoreSub" title="Завантажити цей код у редактор">${icon('reset')}</button>
            <button class="icon-btn sm" id="copySub" title="Копіювати">${icon('copy')}</button></div>
          <pre id="subCode">${esc(s.code)}</pre>
        </div>
      </div>`;
    $('#goEditorial', body)?.addEventListener('click', () => {
      view.leftTab = 'editorial';
      renderLeft();
    });
    $('#copySub').onclick = () => copyText(s.code);
    $('#restoreSub').onclick = () => {
      if (!view.editor || !confirm('Замінити код у редакторі кодом цього надсилання?')) return;
      view.editor.setValue(s.code);
      toast('Код надсилання завантажено');
    };
    const html = await highlight(s.code);
    if (view && view.shownSub === s && $('#subCode')) $('#subCode').innerHTML = html;
  }

  function nextUnsolved(p) {
    const i = PROBLEMS.indexOf(p);
    return [...PROBLEMS.slice(i + 1), ...PROBLEMS.slice(0, i)].find((q) => !Store.d.solved[q.id]);
  }

  // ---- Консоль ----
  function saveCases() {
    const ex = exampleInputs(view.p);
    const same = view.cases.length === ex.length && view.cases.every((c, i) => c === ex[i]);
    if (same) delete Store.d.cases[view.p.id];
    else Store.d.cases[view.p.id] = view.cases;
    Store.save();
  }

  function ioBlock(label, text, { compareTo = null } = {}) {
    let html;
    if (!text) html = '<span class="muted">(порожньо)</span>';
    else if (compareTo != null) {
      const mode = view.p.checker;
      const other = compareTo.replace(/\r/g, '').split('\n');
      html = text
        .replace(/\n$/, '')
        .split('\n')
        .map((line, i) => {
          const same =
            mode === 'lines'
              ? line.replace(/\s+$/, '') === (other[i] ?? '').replace(/\s+$/, '')
              : Judge.compare(other[i] ?? '', line, mode === 'float' ? 'float' : 'tokens', view.p.eps);
          return same ? esc(line) : `<span class="ln-bad">${esc(line) || ' '}</span>`;
        })
        .join('\n');
    } else html = esc(text.replace(/\n$/, ''));
    return `<div class="io-label">${label}</div><pre class="io-box">${html}</pre>`;
  }

  function renderConsole() {
    updateRunButtons();
    if (view.debug) return renderDebug();
    const head = $('#consoleHead');
    head.innerHTML = `
      <button class="ptab ${view.consoleTab === 'cases' ? 'on' : ''}" data-ctab="cases">${icon('testBox')}Тестові дані</button>
      <span class="tab-sep"></span>
      <button class="ptab ${view.consoleTab === 'result' ? 'on' : ''}" data-ctab="result">${icon('terminal')}Результат</button>`;
    $$('[data-ctab]', head).forEach(
      (b) =>
        (b.onclick = () => {
          view.consoleTab = b.dataset.ctab;
          renderConsole();
        })
    );
    const body = $('#consoleBody');

    if (view.busy === 'debug') {
      body.innerHTML = `<div class="judging"><span class="spinner"></span>Підготовка налагодження: розбір коду, компіляція, запис кроків…</div>`;
      return;
    }

    if (view.consoleTab === 'cases') {
      const i = Math.min(view.activeCase, view.cases.length - 1);
      view.activeCase = i;
      body.innerHTML = `
        <div class="case-tabs">
          ${view.cases
            .map(
              (_, k) =>
                `<span class="case-tab ${k === i ? 'on' : ''}" data-case="${k}">Випадок ${k + 1}${
                  view.cases.length > 1 ? `<button class="x" data-del="${k}" title="Видалити">${icon('x')}</button>` : ''
                }</span>`
            )
            .join('')}
          ${view.cases.length < 8 ? `<button class="icon-btn sm" id="addCase" title="Додати випадок">${icon('plus')}</button>` : ''}
          <span class="spacer"></span>
          <button class="text-btn" id="resetCases" title="Повернути приклади з умови">${icon('reset')}Скинути</button>
        </div>
        <div class="io-label">stdin =</div>
        <textarea class="case-input" id="caseInput" spellcheck="false" placeholder="Вхідні дані для програми…">${esc(view.cases[i])}</textarea>`;
      const ta = $('#caseInput');
      ta.style.height = Math.min(320, Math.max(64, ta.scrollHeight + 4)) + 'px';
      ta.oninput = () => {
        view.cases[i] = ta.value;
        saveCases();
      };
      $$('[data-case]', body).forEach(
        (el) =>
          (el.onclick = (e) => {
            if (e.target.closest('[data-del]')) return;
            view.activeCase = +el.dataset.case;
            renderConsole();
          })
      );
      $$('[data-del]', body).forEach(
        (b) =>
          (b.onclick = () => {
            view.cases.splice(+b.dataset.del, 1);
            saveCases();
            renderConsole();
          })
      );
      const add = $('#addCase');
      if (add)
        add.onclick = () => {
          view.cases.push(view.cases[i] || '');
          view.activeCase = view.cases.length - 1;
          saveCases();
          renderConsole();
          $('#caseInput').focus();
        };
      $('#resetCases').onclick = () => {
        view.cases = exampleInputs(view.p);
        view.activeCase = 0;
        saveCases();
        renderConsole();
      };
      return;
    }

    // вкладка «Результат»
    if (view.busy === 'run') {
      body.innerHTML = `<div class="judging"><span class="spinner"></span>Компіляція та запуск…</div>`;
      return;
    }
    const r = view.runResult;
    if (!r) {
      body.innerHTML = `<div class="console-empty">Спершу запустіть код</div>`;
      return;
    }
    if (r.error) {
      body.innerHTML = `<div class="run-verdict"><h3 class="bad">Не вдалося виконати</h3></div><p class="warn-line">${esc(r.error)}</p>`;
      return;
    }
    if (r.compileError) {
      body.innerHTML = `<div class="run-verdict"><h3 class="bad">${VERDICT.ce.text}</h3></div><pre class="err-box">${esc(r.compilerOutput)}</pre>`;
      return;
    }
    const firstBad = r.cases.find((c) => c.status !== 'ok');
    const allPass = r.cases.every((c) => c.pass !== false && c.status === 'ok');
    const verdict = firstBad ? VERDICT[firstBad.status] : allPass ? { text: 'Прийнято', cls: 'ok' } : VERDICT.wa;
    const tle = r.cases.some((c) => c.status === 'tle');
    const ms = Math.max(...r.cases.map((x) => x.run.timeMs || 0));
    const i = r.active ?? 0;
    const c = r.cases[i];
    body.innerHTML = `
      <div class="run-verdict"><h3 class="${verdict.cls}">${verdict.text}</h3><span>Час виконання: ${tle ? `> ${Judge.TIME_LIMIT * 1000}` : ms} мс</span></div>
      <div class="case-tabs">
        ${r.cases
          .map((x, k) => {
            const ok = x.status === 'ok' && x.pass !== false;
            return `<span class="case-tab ${k === i ? 'on' : ''}" data-rcase="${k}"><i class="dot ${ok ? 'ok' : 'bad'}"></i>Випадок ${k + 1}</span>`;
          })
          .join('')}
      </div>
      ${c.status !== 'ok' ? `<pre class="err-box">${esc(Judge.describeRun(c.run))}</pre>` : ''}
      ${ioBlock('Вхід', c.input)}
      ${ioBlock('Вивід', c.run.stdout, { compareTo: c.pass === false && c.expected != null ? c.expected : null })}
      ${c.run.truncated ? `<p class="note-line">Вивід обрізано.</p>` : ''}
      ${c.run.stderr ? ioBlock('stderr', c.run.stderr) : ''}
      ${c.expected != null ? ioBlock('Очікуваний вивід', c.expected) : ''}`;
    $$('[data-rcase]', body).forEach(
      (el) =>
        (el.onclick = () => {
          r.active = +el.dataset.rcase;
          renderConsole();
        })
    );
  }

  // ---- Налагодження ----
  // Програма виконується один раз із записом кожного кроку, далі ми лише переміщуємось записом.
  async function startDebug() {
    if (!view || view.busy || view.debug || !view.editor) return;
    if (!view.editor.canDebug) return toast('Налагодження доступне лише в повному редакторі коду');
    const current = view;
    const p = view.p;
    const code = view.editor.getValue();
    const caseIndex = Math.min(view.activeCase, view.cases.length - 1);
    const input = view.cases[caseIndex].endsWith('\n') ? view.cases[caseIndex] : view.cases[caseIndex] + '\n';
    view.busy = 'debug';
    view.consoleTab = 'cases';
    renderConsole();
    try {
      const prep = await window.Debugger.prepare(p.prelude, code, p.driver, Judge.assemble);
      if (view !== current) return;
      if (!prep.functions) throw new Error('У коді не знайдено жодної функції для налагодження.');
      const r = await Judge.runOnce(prep.program, input);
      if (view !== current) return;
      if (r.compileError) {
        // повідомлення від розміченого коду незрозумілі, тож показуємо звичайну компіляцію
        view.busy = null;
        view.consoleTab = 'result';
        const plain = await Judge.execute(fullProgram(p, code), [input]).catch(() => null);
        if (view !== current) return;
        if (plain && plain.compileError) {
          view.editor.setMarkers(plain.diagnostics);
          view.runResult = { compileError: true, compilerOutput: plain.compilerOutput };
        } else view.runResult = { error: 'Не вдалося підготувати код до налагодження.\n' + r.compilerOutput.slice(0, 1500) };
        renderConsole();
        return;
      }
      const trace = window.Debugger.parseTrace(r.stderr);
      view.debug = {
        caseIndex,
        input,
        steps: trace.steps,
        truncated: trace.truncated,
        userErr: trace.userErr,
        stdout: r.stdout,
        exitCode: r.exitCode,
        timedOut: r.timedOut,
        i: 0,
        frame: 0,
      };
      view.editor.setMarkers([]);
      view.editor.setReadOnly(true);
      const bps = new Set(view.editor.breakpoints());
      const first = trace.steps.findIndex((s) => bps.has(s.line));
      view.debug.i = bps.size ? (first < 0 ? trace.steps.length : first) : 0;
    } catch (e) {
      if (view !== current) return;
      view.runResult = { error: /завантажити/.test(e.message) ? 'Не вдалося завантажити розбір C++ для налагоджувача. Перевірте з’єднання з інтернетом.' : e.message };
      view.consoleTab = 'result';
    }
    view.busy = null;
    renderConsole();
  }

  function stopDebug() {
    if (!view || !view.debug) return;
    view.debug = null;
    view.editor.showDebug(null);
    view.editor.setReadOnly(false);
    renderConsole();
  }

  function debugMove(kind) {
    const d = view && view.debug;
    if (!d) return;
    const { steps } = d;
    const cur = steps[d.i];
    const find = (pred) => {
      for (let j = d.i + 1; j < steps.length; j++) if (pred(steps[j])) return j;
      return steps.length; // кінець запису
    };
    if (kind === 'back') d.i = Math.max(0, d.i - 1);
    else if (!cur) return;
    else if (kind === 'into') d.i = d.i + 1;
    else if (kind === 'over') d.i = find((s) => s.depth <= cur.depth);
    else if (kind === 'out') d.i = find((s) => s.depth < cur.depth);
    else if (kind === 'cont') {
      const bps = new Set(view.editor.breakpoints());
      d.i = find((s) => bps.has(s.line));
    }
    d.frame = 0;
    renderDebug();
  }

  function renderDebug() {
    const d = view.debug;
    const { steps } = d;
    const step = steps[d.i];
    const done = !step;
    const head = $('#consoleHead');
    const ctl = (kind, ic, title, disabled) =>
      `<button class="icon-btn sm dbg-ctl" data-dbg="${kind}" title="${title}" ${disabled ? 'disabled' : ''}>${icon(ic)}</button>`;
    head.innerHTML = `
      <span class="ptab on">${icon('bug')}Налагодження</span>
      <span class="dbg-controls">
        ${ctl('cont', 'cont', 'Продовжити до наступної точки зупинки (F5)', done)}
        ${ctl('over', 'stepOver', 'Крок з обходом (F10)', done)}
        ${ctl('into', 'stepInto', 'Крок із заходом (F11)', done)}
        ${ctl('out', 'stepOut', 'Крок з виходом (Shift + F11)', done || step.depth < 2)}
        <span class="tab-sep"></span>
        ${ctl('back', 'stepBack', 'Крок назад', d.i === 0)}
        ${ctl('stop', 'stop', 'Зупинити налагодження (Shift + F5)', false)}
      </span>
      <span class="spacer"></span>
      <span class="dbg-pos">${steps.length ? `Крок ${Math.min(d.i + 1, steps.length)} з ${steps.length}` : ''}</span>`;
    $$('[data-dbg]', head).forEach((b) => (b.onclick = () => (b.dataset.dbg === 'stop' ? stopDebug() : debugMove(b.dataset.dbg))));

    const body = $('#consoleBody');
    let status;
    if (!steps.length) status = `<p class="dbg-note">Жоден рядок вашої функції не виконався — можливо, вона ще порожня.</p>`;
    else if (done)
      status = `<p class="dbg-note ok">${d.truncated ? 'Запис зупинено: досягнуто ліміту кроків (дуже довге виконання). Поставте точку зупинки ближче до місця, яке цікавить.' : d.timedOut ? 'Програма не завершилась вчасно.' : 'Програма завершилась.'}</p>`;
    else status = '';

    let main = '';
    if (step) {
      const frame = step.stack[Math.min(d.frame, step.stack.length - 1)];
      // попереднє значення змінних того самого кадру — щоб підсвітити змінені
      const prevStep = steps[d.i - 1];
      const prevFrame = prevStep && prevStep.stack.find((f) => f.id === frame.id);
      const prev = new Map(prevFrame ? prevFrame.vars : []);
      main = `
        <div class="dbg-grid">
          <section class="dbg-box">
            <div class="dbg-h">Змінні <span>${esc(frame.name)}</span></div>
            ${
              frame.vars.length
                ? `<div class="dbg-vars">${frame.vars
                    .map(
                      ([n, v]) =>
                        `<div class="dbg-var ${prevFrame && prev.get(n) !== v ? 'changed' : ''}"><span class="vn">${esc(n)}</span><span class="vv" title="${esc(v)}">${esc(v)}</span></div>`
                    )
                    .join('')}</div>`
                : `<p class="dbg-empty">Немає змінних у цій точці</p>`
            }
          </section>
          <section class="dbg-box">
            <div class="dbg-h">Стек викликів</div>
            ${step.stack
              .map(
                (f, k) =>
                  `<button class="dbg-frame ${k === d.frame ? 'on' : ''}" data-frame="${k}"><span>${esc(f.name)}</span><span class="ln">рядок ${f.line}</span></button>`
              )
              .join('')}
            <div class="dbg-frame main"><span>main()</span><span class="ln">прихований</span></div>
          </section>
        </div>`;
      view.editor.showDebug(step.line, frame.line);
    } else view.editor.showDebug(null);

    const output =
      done || !steps.length
        ? `${ioBlock('Вивід програми', d.stdout)}${d.userErr ? ioBlock('stderr', d.userErr) : ''}`
        : `<details class="dbg-out"><summary>Вивід програми після завершення</summary>${ioBlock('', d.stdout)}</details>`;
    body.innerHTML = `
      <div class="dbg">
        ${status}
        ${main}
        <div class="dbg-meta">Випадок ${d.caseIndex + 1}${steps.length ? ` · ${steps.length} ${plural(steps.length, 'крок', 'кроки', 'кроків')}` : ''} · клацніть ліворуч від номера рядка, щоб поставити точку зупинки</div>
        ${output}
      </div>`;
    $$('[data-frame]', body).forEach(
      (b) =>
        (b.onclick = () => {
          d.frame = +b.dataset.frame;
          renderDebug();
        })
    );
    updateRunButtons();
  }

  // ---- Запуск і перевірка ----
  function markTried() {
    if (!Store.d.tried[view.p.id]) {
      Store.d.tried[view.p.id] = Date.now();
      Store.save();
    }
  }

  async function runCases() {
    if (!view || view.busy || view.debug || !view.editor) return;
    const current = view;
    const p = view.p;
    const code = view.editor.getValue();
    const inputs = view.cases.map((c) => (c.endsWith('\n') ? c : c + '\n'));
    const known = new Map(p.examples.map((e) => [e.input, e.output]));
    view.busy = 'run';
    view.consoleTab = 'result';
    renderConsole();
    try {
      // для власних вхідних даних очікувану відповідь дає еталонний розв'язок — запускаємо його паралельно
      const unknown = [...new Set(inputs.filter((x) => !known.has(x)))];
      const refPromise = unknown.length ? Judge.execute(fullProgram(p, p.solution), unknown).catch(() => null) : Promise.resolve(null);
      const mine = await Judge.execute(fullProgram(p, code), inputs, { expected: inputs.map((x) => known.get(x)) });
      if (view !== current) return;
      markTried();
      view.editor.setMarkers(mine.diagnostics);
      if (mine.compileError) {
        view.runResult = { compileError: true, compilerOutput: mine.compilerOutput };
      } else {
        const ref = await refPromise;
        if (ref && !ref.compileError) ref.runs.forEach((run, k) => run.status === 'ok' && known.set(unknown[k], run.stdout));
        if (view !== current) return;
        view.runResult = {
          cases: inputs.map((input, k) => {
            const run = mine.runs[k];
            const expected = known.get(input) ?? null;
            const pass = run.status === 'ok' && expected != null ? Judge.compare(expected, run.stdout, p.checker, p.eps) : run.status === 'ok' ? null : false;
            return { input, run, status: run.status, expected, pass };
          }),
        };
      }
    } catch (e) {
      if (view !== current) return;
      view.runResult = { error: e.message };
    }
    view.busy = null;
    renderConsole();
  }

  async function submit() {
    if (!view || view.busy || view.debug || !view.editor) return;
    const current = view;
    const p = view.p;
    const code = view.editor.getValue();
    view.busy = 'submit';
    view.shownSub = { verdict: 'pending', t: Date.now(), code };
    view.leftTab = 'result';
    updateRunButtons();
    renderLeft();
    let sub;
    try {
      const res = await Judge.execute(
        fullProgram(p, code),
        p.tests.map((t) => t.input),
        { expected: p.tests.map((t) => t.output) }
      );
      if (view !== current) return;
      markTried();
      view.editor.setMarkers(res.diagnostics);
      if (res.compileError) {
        sub = { verdict: 'ce', passed: 0, total: p.tests.length, compilerOutput: res.compilerOutput.slice(0, 4000) };
      } else {
        const statuses = res.runs.map((run, k) => {
          if (run.status !== 'ok') return run.status;
          return Judge.compare(p.tests[k].output, run.stdout, p.checker, p.eps) ? 'ac' : 'wa';
        });
        const firstBad = statuses.findIndex((s) => s !== 'ac');
        const verdict = firstBad < 0 ? 'ac' : statuses[firstBad];
        const run = res.runs[firstBad];
        sub = {
          verdict,
          statuses,
          passed: statuses.filter((s) => s === 'ac').length,
          total: p.tests.length,
          ms: Math.max(0, ...res.runs.map((x) => x.timeMs || 0)),
          kb: Math.max(0, ...res.runs.map((x) => x.memKb || 0)),
          fail:
            firstBad < 0
              ? null
              : {
                  index: firstBad,
                  out: (run.stdout || '').slice(0, 4000),
                  err: (run.stderr || '').slice(0, 1000),
                  message: run.status === 'ok' ? '' : Judge.describeRun(run),
                },
        };
        if (verdict === 'ac' && !Store.d.solved[p.id]) {
          Store.d.solved[p.id] = Date.now();
          toast('Задачу розв’язано!');
        }
      }
      sub.t = Date.now();
      sub.code = code;
      const list = (Store.d.subs[p.id] = Store.d.subs[p.id] || []);
      list.unshift(sub);
      list.length = Math.min(list.length, 20);
      Store.save();
    } catch (e) {
      if (view !== current) return;
      sub = { verdict: 'error', message: e.message, t: Date.now(), code };
    }
    view.busy = null;
    view.shownSub = sub;
    view.leftTab = 'result';
    renderNavbar();
    renderLeft();
  }

  // ---- Зміна розмірів панелей ----
  function setupGutters() {
    const ws = $('#ws');
    const drag = (gutter, onMove) => {
      gutter.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        gutter.setPointerCapture(e.pointerId);
        gutter.classList.add('drag');
        document.body.classList.add('resizing');
        const move = (ev) => onMove(ev);
        const up = () => {
          gutter.classList.remove('drag');
          document.body.classList.remove('resizing');
          gutter.removeEventListener('pointermove', move);
          gutter.removeEventListener('pointerup', up);
          Store.save();
        };
        gutter.addEventListener('pointermove', move);
        gutter.addEventListener('pointerup', up);
      });
    };
    const layout = (Store.d.layout = Store.d.layout || {});
    drag($('#gutV'), (ev) => {
      const r = ws.getBoundingClientRect();
      const pct = Math.min(70, Math.max(25, ((ev.clientX - r.left) / r.width) * 100));
      layout.left = +pct.toFixed(1);
      ws.style.setProperty('--left-w', pct + '%');
    });
    drag($('#gutH'), (ev) => {
      const col = $('.right-col').getBoundingClientRect();
      const h = Math.min(col.height - 170, Math.max(100, col.bottom - ev.clientY));
      layout.console = Math.round(h);
      ws.style.setProperty('--console-h', h + 'px');
    });
  }

  // ===================== Маршрутизація =====================
  function router() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const [path, query] = hash.split('?');
    const m = path.match(/^\/p\/([\w-]+)$/);
    closePopover();
    leaveProblem();
    if (m && byId.has(m[1])) {
      route = { name: 'problem', problem: byId.get(m[1]) };
      document.title = `${route.problem.num}. ${route.problem.title} · lab++`;
      document.body.classList.add('in-workspace');
      renderProblem(route.problem);
      renderNavbar();
    } else {
      route = { name: 'home' };
      document.title = 'Задачі · lab++';
      document.body.classList.remove('in-workspace');
      renderNavbar();
      renderHome(new URLSearchParams(query || ''));
    }
    window.scrollTo(0, 0);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePopover();
      closePalette();
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !(e.target.closest && e.target.closest('.monaco-editor'))) {
      e.preventDefault();
      openPalette();
      return;
    }
    // клавіші налагоджувача як у VS Code: F5, F10, F11, Shift+F11, Shift+F5
    if (view && /^F(5|10|11)$/.test(e.key)) {
      e.preventDefault();
      if (e.key === 'F5') {
        if (e.shiftKey) stopDebug();
        else if (view.debug) debugMove('cont');
        else startDebug();
      } else if (view.debug) debugMove(e.key === 'F10' ? 'over' : e.shiftKey ? 'out' : 'into');
      return;
    }
    if (!view || !(e.ctrlKey || e.metaKey)) return;
    if (e.target.closest && e.target.closest('.monaco-editor')) return; // там свої гарячі клавіші
    if (e.key === "'") {
      e.preventDefault();
      runCases();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  });

  window.addEventListener('hashchange', router);
  router();
  // редактор підвантажуємо заздалегідь, поки користувач читає список
  setTimeout(() => loadMonaco().catch(() => {}), 300);
})();
