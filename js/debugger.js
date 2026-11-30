// Налагоджувач «із записом». Готового gdb на онлайн-компіляторах немає, тому код студента
// розмічається перед компіляцією: перед кожним оператором вставляється виклик, що записує
// номер рядка і значення видимих змінних, а на початку кожної функції — кадр стека.
// Вставки робляться в тих самих рядках, тож номери рядків не зсуваються. Програма
// виконується один раз, а браузер потім «прокручує» запис: кроки вперед і назад,
// точки зупинки, змінні, стек викликів.
(function (root) {
  'use strict';

  const TS_VERSION = '0.22.6';
  const CPP_GRAMMAR = 'https://cdn.jsdelivr.net/npm/tree-sitter-cpp@0.23.4/tree-sitter-cpp.wasm';

  // Код, що підключається перед програмою. Записи йдуть у stderr з маркером \036 на початку рядка.
  const RUNTIME = String.raw`
#include <cstdio>
#include <cstdlib>
#include <string>
#include <sstream>
#include <iomanip>
#include <iostream>
#include <type_traits>
#include <utility>
#include <vector>
#include <array>
#include <deque>
#include <list>
#include <map>
#include <set>
#include <unordered_map>
#include <unordered_set>
#include <stack>
#include <queue>
namespace __dbg {
const long STEP_LIMIT = 2500;
const std::size_t BYTE_LIMIT = 26000;
const std::size_t MAX_ITEMS = 20;
static long steps_ = 0;
static std::size_t bytes_ = 0;
static int depth_ = 0;
inline std::string mark(char kind) { return std::string(1, '\036') + kind + ' '; }
inline void emit(const std::string& s) {
  bytes_ += s.size() + 1;
  std::fputs(s.c_str(), stderr);
  std::fputc('\n', stderr);
}
inline void checkLimit() {
  if (++steps_ > STEP_LIMIT || bytes_ > BYTE_LIMIT) {
    std::cout.flush();
    std::fflush(stdout);
    std::fputs("\036X\n", stderr);
    std::fflush(stderr);
    std::_Exit(0);
  }
}

template <class T, class = void> struct printable : std::false_type {};
template <class T>
struct printable<T, std::void_t<decltype(std::declval<std::ostream&>() << std::declval<const T&>())>> : std::true_type {};

template <class T> void show(std::ostream& os, const T& v);
inline void show(std::ostream& os, const std::string& s);
inline void show(std::ostream& os, char c);
inline void show(std::ostream& os, signed char c);
inline void show(std::ostream& os, unsigned char c);
inline void show(std::ostream& os, bool b);
inline void show(std::ostream& os, const char* p);
inline void show(std::ostream& os, char* p);
inline void show(std::ostream& os, const std::vector<bool>& v);
template <std::size_t N> void show(std::ostream& os, const char (&a)[N]);
template <class T, std::size_t N> void show(std::ostream& os, const T (&a)[N]);
template <class A, class B> void show(std::ostream& os, const std::pair<A, B>& p);
template <class T, class Al> void show(std::ostream& os, const std::vector<T, Al>& v);
template <class T, std::size_t N> void show(std::ostream& os, const std::array<T, N>& v);
template <class T, class Al> void show(std::ostream& os, const std::deque<T, Al>& v);
template <class T, class Al> void show(std::ostream& os, const std::list<T, Al>& v);
template <class T, class C, class Al> void show(std::ostream& os, const std::set<T, C, Al>& v);
template <class T, class C, class Al> void show(std::ostream& os, const std::multiset<T, C, Al>& v);
template <class K, class V, class C, class Al> void show(std::ostream& os, const std::map<K, V, C, Al>& m);
template <class K, class V, class C, class Al> void show(std::ostream& os, const std::multimap<K, V, C, Al>& m);
template <class T, class H, class E, class Al> void show(std::ostream& os, const std::unordered_set<T, H, E, Al>& v);
template <class K, class V, class H, class E, class Al> void show(std::ostream& os, const std::unordered_map<K, V, H, E, Al>& m);
template <class T, class C> void show(std::ostream& os, const std::stack<T, C>& s);
template <class T, class C> void show(std::ostream& os, const std::queue<T, C>& q);
template <class T, class C, class Cmp> void show(std::ostream& os, const std::priority_queue<T, C, Cmp>& q);

inline void quoted(std::ostream& os, const char* s, std::size_t n, char q) {
  os << q;
  for (std::size_t i = 0; i < n && i < 120; i++) {
    char c = s[i];
    if (c == '\n') os << "\\n";
    else if (c == '\t') os << "\\t";
    else if (c == '\r') os << "\\r";
    else if (c == '\0') os << "\\0";
    else if (c == q || c == '\\') os << '\\' << c;
    else os << c;
  }
  if (n > 120) os << "…";
  os << q;
}
template <class It> void seq(std::ostream& os, It b, It e, std::size_t n, const char* open, const char* close) {
  os << open;
  std::size_t i = 0;
  for (; b != e && i < MAX_ITEMS; ++b, ++i) {
    if (i) os << ", ";
    show(os, *b);
  }
  if (n > MAX_ITEMS) os << ", … (" << n << ")";
  os << close;
}
template <class It> void pairs(std::ostream& os, It b, It e, std::size_t n) {
  os << '{';
  std::size_t i = 0;
  for (; b != e && i < MAX_ITEMS; ++b, ++i) {
    if (i) os << ", ";
    show(os, b->first);
    os << ": ";
    show(os, b->second);
  }
  if (n > MAX_ITEMS) os << ", … (" << n << ")";
  os << '}';
}

template <class T> void show(std::ostream& os, const T& v) {
  if constexpr (std::is_enum_v<T>) os << static_cast<long long>(v);
  else if constexpr (std::is_pointer_v<T>) os << static_cast<const void*>(v);
  else if constexpr (printable<T>::value) os << v;
  else if constexpr (std::is_class_v<T>) os << "{…}";
  else os << "?";
}
inline void show(std::ostream& os, const std::string& s) { quoted(os, s.data(), s.size(), '"'); }
inline void show(std::ostream& os, char c) { quoted(os, &c, 1, '\''); }
inline void show(std::ostream& os, signed char c) { os << static_cast<int>(c); }
inline void show(std::ostream& os, unsigned char c) { os << static_cast<int>(c); }
inline void show(std::ostream& os, bool b) { os << (b ? "true" : "false"); }
inline void show(std::ostream& os, const char* p) { os << static_cast<const void*>(p); }
inline void show(std::ostream& os, char* p) { os << static_cast<const void*>(p); }
inline void show(std::ostream& os, const std::vector<bool>& v) {
  os << '[';
  for (std::size_t i = 0; i < v.size() && i < MAX_ITEMS; i++) os << (i ? ", " : "") << (v[i] ? "true" : "false");
  if (v.size() > MAX_ITEMS) os << ", … (" << v.size() << ")";
  os << ']';
}
template <std::size_t N> void show(std::ostream& os, const char (&a)[N]) {
  std::size_t n = 0;
  while (n < N && a[n]) n++;
  quoted(os, a, n, '"');
}
template <class T, std::size_t N> void show(std::ostream& os, const T (&a)[N]) { seq(os, a, a + N, N, "[", "]"); }
template <class A, class B> void show(std::ostream& os, const std::pair<A, B>& p) {
  os << '(';
  show(os, p.first);
  os << ", ";
  show(os, p.second);
  os << ')';
}
template <class T, class Al> void show(std::ostream& os, const std::vector<T, Al>& v) { seq(os, v.begin(), v.end(), v.size(), "[", "]"); }
template <class T, std::size_t N> void show(std::ostream& os, const std::array<T, N>& v) { seq(os, v.begin(), v.end(), N, "[", "]"); }
template <class T, class Al> void show(std::ostream& os, const std::deque<T, Al>& v) { seq(os, v.begin(), v.end(), v.size(), "[", "]"); }
template <class T, class Al> void show(std::ostream& os, const std::list<T, Al>& v) { seq(os, v.begin(), v.end(), v.size(), "[", "]"); }
template <class T, class C, class Al> void show(std::ostream& os, const std::set<T, C, Al>& v) { seq(os, v.begin(), v.end(), v.size(), "{", "}"); }
template <class T, class C, class Al> void show(std::ostream& os, const std::multiset<T, C, Al>& v) { seq(os, v.begin(), v.end(), v.size(), "{", "}"); }
template <class K, class V, class C, class Al> void show(std::ostream& os, const std::map<K, V, C, Al>& m) { pairs(os, m.begin(), m.end(), m.size()); }
template <class K, class V, class C, class Al> void show(std::ostream& os, const std::multimap<K, V, C, Al>& m) { pairs(os, m.begin(), m.end(), m.size()); }
template <class T, class H, class E, class Al> void show(std::ostream& os, const std::unordered_set<T, H, E, Al>& v) { seq(os, v.begin(), v.end(), v.size(), "{", "}"); }
template <class K, class V, class H, class E, class Al> void show(std::ostream& os, const std::unordered_map<K, V, H, E, Al>& m) { pairs(os, m.begin(), m.end(), m.size()); }
template <class T, class C> void show(std::ostream& os, const std::stack<T, C>& s) {
  os << "stack(розмір " << s.size();
  if (!s.empty()) { os << ", верхній "; show(os, s.top()); }
  os << ')';
}
template <class T, class C> void show(std::ostream& os, const std::queue<T, C>& q) {
  os << "queue(розмір " << q.size();
  if (!q.empty()) { os << ", перший "; show(os, q.front()); }
  os << ')';
}
template <class T, class C, class Cmp> void show(std::ostream& os, const std::priority_queue<T, C, Cmp>& q) {
  os << "priority_queue(розмір " << q.size();
  if (!q.empty()) { os << ", верхній "; show(os, q.top()); }
  os << ')';
}

struct Frame {
  int depth;
  std::map<std::string, std::string> last;
  explicit Frame(const char* name) : depth(++depth_) { emit(mark('C') + std::to_string(depth) + " " + name); }
  ~Frame() {
    emit(mark('R') + std::to_string(depth));
    --depth_;
  }
};
struct Step {
  Frame& f;
  Step(Frame& frame, int line, const char* names) : f(frame) {
    checkLimit();
    emit(mark('S') + std::to_string(line) + " " + std::to_string(f.depth) + " " + names);
  }
  template <class T> void add(const char* name, const T& v) {
    std::ostringstream os;
    os << std::setprecision(12);
    show(os, v);
    std::string s = os.str();
    if (s.size() > 400) s = s.substr(0, 400) + "…";
    for (char& c : s)
      if (c == '\n' || c == '\r') c = ' ';
    auto it = f.last.find(name);
    if (it != f.last.end() && it->second == s) return;  // записуємо лише змінені значення
    f.last[name] = s;
    emit(mark('V') + name + "\t" + s);
  }
};
}  // namespace __dbg
`;

  // ---------- tree-sitter ----------
  let parserPromise = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Не вдалося завантажити ' + src));
      document.head.appendChild(s);
    });
  }

  // У браузері; у Node (для перевірки) парсер передається ззовні через setParser
  function loadParser() {
    if (parserPromise) return parserPromise;
    parserPromise = (async () => {
      const base = `https://cdn.jsdelivr.net/npm/web-tree-sitter@${TS_VERSION}/`;
      // AMD-завантажувач Monaco перехопив би модуль, тому тимчасово ховаємо define
      const savedDefine = root.define;
      root.define = undefined;
      try {
        await loadScript(base + 'tree-sitter.js');
      } finally {
        root.define = savedDefine;
      }
      const TS = root.TreeSitter;
      await TS.init({ locateFile: () => base + 'tree-sitter.wasm' });
      const lang = await TS.Language.load(CPP_GRAMMAR);
      const parser = new TS();
      parser.setLanguage(lang);
      return parser;
    })();
    parserPromise.catch(() => (parserPromise = null));
    return parserPromise;
  }
  function setParser(parser) {
    parserPromise = Promise.resolve(parser);
  }

  // ---------- аналіз коду ----------
  const STATEMENTS = new Set([
    'expression_statement', 'declaration', 'return_statement', 'if_statement', 'for_statement', 'for_range_loop',
    'while_statement', 'do_statement', 'switch_statement', 'break_statement', 'continue_statement', 'compound_statement',
    'goto_statement', 'labeled_statement', 'throw_statement', 'try_statement',
  ]);

  // Ім'я з декларатора: int *p, &r, a[10], x = 5 ...
  function declaratorName(node) {
    let vla = false;
    while (node) {
      switch (node.type) {
        case 'identifier':
          return vla ? null : node.text;
        case 'init_declarator':
        case 'pointer_declarator':
        case 'parenthesized_declarator':
        case 'attributed_declarator':
          node = node.childForFieldName('declarator') || node.namedChildren.find((c) => c.type.endsWith('declarator') || c.type === 'identifier');
          break;
        case 'array_declarator': {
          const size = node.childForFieldName('size');
          // масив змінної довжини (int a[n]) неможливо передати в шаблон — пропускаємо
          if (size && size.type !== 'number_literal') vla = true;
          node = node.childForFieldName('declarator');
          break;
        }
        case 'reference_declarator':
          node = node.namedChildren.find((c) => c.type !== 'attribute_specifier');
          break;
        default:
          return null; // function_declarator (прототип) тощо
      }
    }
    return null;
  }

  function declaredNames(decl) {
    const names = [];
    for (const d of decl.childrenForFieldName('declarator')) {
      if (d.type === 'structured_binding_declarator') {
        for (const id of d.namedChildren) if (id.type === 'identifier') names.push(id.text);
      } else if (d.type === 'init_declarator' && d.childForFieldName('declarator')?.type === 'structured_binding_declarator') {
        for (const id of d.childForFieldName('declarator').namedChildren) if (id.type === 'identifier') names.push(id.text);
      } else {
        const n = declaratorName(d);
        if (n) names.push(n);
      }
    }
    return names;
  }

  function functionInfo(fn) {
    let d = fn.childForFieldName('declarator');
    while (d && d.type !== 'function_declarator') d = d.childForFieldName('declarator') || d.namedChildren.find((c) => c.type.endsWith('declarator'));
    if (!d) return null;
    const nameNode = d.childForFieldName('declarator');
    const params = [];
    const list = d.childForFieldName('parameters');
    if (list)
      for (const p of list.namedChildren) {
        if (p.type !== 'parameter_declaration' && p.type !== 'optional_parameter_declaration') continue;
        const decl = p.childForFieldName('declarator');
        const n = decl && declaratorName(decl);
        if (n) params.push(n);
      }
    return { name: nameNode ? nameNode.text.replace(/\s+/g, ' ') : 'function', params };
  }

  function instrumentCode(parser, code) {
    const tree = parser.parse(code);
    const edits = []; // { at, text }
    const insert = (at, text) => edits.push({ at, text });
    const lineOf = (node) => node.startPosition.row + 1;
    let functions = 0;

    const stepText = (line, scope) => {
      const names = [...scope];
      return `{__dbg::Step __s(__dbg_f,${line},"${names.join(',')}");${names.map((n) => `__s.add("${n}",${n});`).join('')}}`;
    };

    function statement(stmt, scope, inBlock) {
      if (stmt.type === 'compound_statement') return block(stmt, scope);
      if (!STATEMENTS.has(stmt.type)) return;
      if (inBlock) insert(stmt.startIndex, stepText(lineOf(stmt), scope));
      else {
        // тіло без фігурних дужок: if (c) x++;  →  if (c) {крок x++;}
        insert(stmt.startIndex, '{' + stepText(lineOf(stmt), scope));
        insert(stmt.endIndex, '}');
      }
      children(stmt, scope);
    }

    function body(node, scope) {
      if (!node) return;
      if (node.type === 'compound_statement') block(node, scope);
      else statement(node, scope, false);
    }

    function withDecls(scope, node) {
      const s = new Set(scope);
      if (!node) return s;
      if (node.type === 'declaration') declaredNames(node).forEach((n) => s.add(n));
      else for (const c of node.namedChildren) if (c.type === 'declaration' || c.type === 'init_statement') withDecls(s, c).forEach((n) => s.add(n));
      return s;
    }

    function children(stmt, scope) {
      switch (stmt.type) {
        case 'if_statement': {
          const inner = withDecls(scope, stmt.childForFieldName('condition'));
          body(stmt.childForFieldName('consequence'), inner);
          const alt = stmt.childForFieldName('alternative');
          if (alt) body(alt.type === 'else_clause' ? alt.namedChildren[alt.namedChildren.length - 1] : alt, inner);
          break;
        }
        case 'for_statement': {
          const inner = withDecls(scope, stmt.childForFieldName('initializer'));
          body(stmt.childForFieldName('body'), inner);
          break;
        }
        case 'for_range_loop': {
          const inner = new Set(scope);
          const d = stmt.childForFieldName('declarator');
          if (d) {
            if (d.type === 'structured_binding_declarator') d.namedChildren.forEach((c) => c.type === 'identifier' && inner.add(c.text));
            else {
              const n = declaratorName(d);
              if (n) inner.add(n);
            }
          }
          body(stmt.childForFieldName('body'), inner);
          break;
        }
        case 'while_statement':
          body(stmt.childForFieldName('body'), withDecls(scope, stmt.childForFieldName('condition')));
          break;
        case 'do_statement':
          body(stmt.childForFieldName('body'), scope);
          break;
        case 'switch_statement': {
          const b = stmt.childForFieldName('body');
          const inner = new Set(scope);
          if (b)
            for (const c of b.namedChildren) {
              if (c.type !== 'case_statement') continue;
              const value = c.childForFieldName('value');
              for (const s of c.namedChildren) {
                if (s === value) continue;
                statement(s, inner, true);
                if (s.type === 'declaration') declaredNames(s).forEach((n) => inner.add(n));
              }
            }
          break;
        }
        case 'labeled_statement': {
          const s = stmt.namedChildren.find((c) => STATEMENTS.has(c.type));
          if (s) children(s, scope);
          break;
        }
        case 'try_statement': {
          body(stmt.childForFieldName('body'), scope);
          for (const c of stmt.namedChildren)
            if (c.type === 'catch_clause') {
              const inner = new Set(scope);
              const params = c.childForFieldName('parameters');
              params?.namedChildren.forEach((p) => {
                const n = p.childForFieldName('declarator') && declaratorName(p.childForFieldName('declarator'));
                if (n) inner.add(n);
              });
              body(c.childForFieldName('body'), inner);
            }
          break;
        }
      }
    }

    function block(node, outer) {
      const scope = new Set(outer);
      for (const c of node.namedChildren) {
        statement(c, scope, true);
        if (c.type === 'declaration') declaredNames(c).forEach((n) => scope.add(n));
      }
    }

    function topLevel(node) {
      for (const c of node.namedChildren) {
        if (c.type === 'function_definition') {
          const info = functionInfo(c);
          const b = c.childForFieldName('body');
          if (!info || !b || b.type !== 'compound_statement') continue;
          functions++;
          insert(b.startIndex + 1, `__dbg::Frame __dbg_f("${info.name.replace(/["\\]/g, '')}");`);
          block(b, new Set(info.params));
        } else if (c.type === 'template_declaration' || c.type === 'namespace_definition' || c.type === 'declaration_list' || c.type === 'linkage_specification') {
          topLevel(c);
        }
      }
    }

    topLevel(tree.rootNode);
    // вставки застосовуємо з кінця, щоб не зсувати позиції; на одній позиції — у порядку додавання
    edits.forEach((e, i) => (e.i = i));
    edits.sort((a, b) => b.at - a.at || b.i - a.i);
    let out = code;
    for (const e of edits) out = out.slice(0, e.at) + e.text + out.slice(e.at);
    return { code: out, functions, hasError: typeof tree.rootNode.hasError === 'function' ? tree.rootNode.hasError() : !!tree.rootNode.hasError };
  }

  // operator<< для структур з прологу (Point, Circle…), щоб у змінних було видно поля
  function structPrinters(parser, prelude) {
    const tree = parser.parse(prelude);
    const out = [];
    for (const c of tree.rootNode.namedChildren) {
      const spec = c.type === 'struct_specifier' ? c : c.namedChildren.find((x) => x.type === 'struct_specifier');
      if (!spec) continue;
      const name = spec.childForFieldName('name');
      const body = spec.childForFieldName('body');
      if (!name || !body) continue;
      const fields = [];
      for (const f of body.namedChildren)
        if (f.type === 'field_declaration')
          for (const d of f.childrenForFieldName('declarator')) if (d.type === 'field_identifier') fields.push(d.text);
      if (!fields.length) continue;
      out.push(
        `inline std::ostream& operator<<(std::ostream& os, const ${name.text}& v) { os << "{"; ` +
          fields.map((f, i) => `os << "${i ? ', ' : ''}${f}: "; __dbg::show(os, v.${f}); `).join('') +
          `return os << "}"; }`
      );
    }
    return out.join('\n');
  }

  /**
   * Готує програму для налагодження: { program, functions } або кидає помилку.
   */
  async function prepare(prelude, code, driver, assemble) {
    const parser = await loadParser();
    const inst = instrumentCode(parser, code);
    const debugPrelude = RUNTIME + '\n' + prelude + '\n' + structPrinters(parser, prelude);
    return { program: assemble(debugPrelude, inst.code, driver), functions: inst.functions, hasError: inst.hasError };
  }

  /**
   * Розбирає запис із stderr у список кроків.
   * Кожен крок: { line, depth, stack: [{ id, name, line, vars: [[ім'я, значення]] }] } (stack[0] — верхній кадр).
   */
  function parseTrace(stderr) {
    const steps = [];
    const userErr = [];
    const frames = [];
    let truncated = false;
    let nextId = 1;
    let pending = false;
    const snapshot = () => {
      if (!pending) return;
      pending = false;
      const top = frames[frames.length - 1];
      steps.push({
        line: top.line,
        depth: frames.length,
        stack: frames
          .slice()
          .reverse()
          .map((f) => ({ id: f.id, name: f.name, line: f.line, vars: f.visible.map((n) => [n, f.vars.has(n) ? f.vars.get(n) : '?']) })),
      });
    };
    for (const raw of stderr.split('\n')) {
      if (raw[0] !== '\x1e') {
        if (raw.trim()) userErr.push(raw);
        continue;
      }
      const kind = raw[1];
      const rest = raw.slice(3);
      if (kind === 'V') {
        const tab = rest.indexOf('\t');
        const top = frames[frames.length - 1];
        if (top) top.vars.set(rest.slice(0, tab), rest.slice(tab + 1));
        continue;
      }
      snapshot();
      if (kind === 'C') {
        const sp = rest.indexOf(' ');
        frames.push({ id: nextId++, name: rest.slice(sp + 1), vars: new Map(), visible: [], line: null });
      } else if (kind === 'R') {
        frames.pop();
      } else if (kind === 'S') {
        const [line, , names] = rest.split(' ');
        const top = frames[frames.length - 1];
        if (!top) continue;
        top.line = +line;
        top.visible = names ? names.split(',') : [];
        pending = true;
      } else if (kind === 'X') {
        truncated = true;
      }
    }
    snapshot();
    return { steps, truncated, userErr: userErr.join('\n') };
  }

  root.Debugger = { prepare, parseTrace, instrumentCode, structPrinters, loadParser, setParser, RUNTIME };
})(typeof window !== 'undefined' ? window : globalThis);
