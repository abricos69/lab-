const { Gen } = require('../tools/gen');
const g = new Gen(404);

// Випадковий коректний вираз без унарних операцій
function randExpr(depth, ops, maxNum = 20) {
  if (depth === 0 || g.next() < 0.25) return String(g.int(0, maxNum));
  const op = g.pick(ops);
  let l = randExpr(depth - 1, ops, maxNum), r = randExpr(depth - 1, ops, maxNum);
  if (op === '^') r = String(g.int(0, 3));
  const e = `${l}${op}${r}`;
  return g.next() < 0.4 ? `(${e})` : e;
}

const precedenceTable = `
<table class="tbl">
<tr><th>Пріоритет</th><th>Операції</th><th>Асоціативність</th></tr>
<tr><td>1 (найвищий)</td><td><code>^</code></td><td>права: <code>2^3^2 = 2^9</code></td></tr>
<tr><td>2</td><td>унарні <code>+</code>, <code>-</code></td><td>права: <code>-2^2 = -(2^2) = -4</code></td></tr>
<tr><td>3</td><td><code>*</code>, <code>/</code>, <code>%</code></td><td>ліва</td></tr>
<tr><td>4</td><td>бінарні <code>+</code>, <code>-</code></td><td>ліва</td></tr>
</table>`;

module.exports = [
  {
    id: 'infix-to-rpn',
    variant: 'Алгоритм перетворення в бездужковий запис',
    title: 'Перетворення в обернену польську нотацію',
    difficulty: 'medium',
    tags: ['стек', 'ОПН', 'розбір виразів'],
    wiki: [{ page: "Польський інверсний запис", match: "Обернена польська нотація" }, { page: "Алгоритм сортувальної станції", match: "алгоритм сортувальної станції" }],
    statement: `
<p><b>Обернена польська нотація</b> (ОПН) — запис виразів, у якому знак операції ставиться після операндів. Наприклад, <code>(a + b) * (z + x)</code> записується як <code>a b + z x + *</code>.</p>
<p>Перетворіть вираз у звичайному (інфіксному) записі в ОПН за допомогою алгоритму з лабораторної роботи (алгоритм сортувальної станції з допоміжним стеком).</p>
<p>Вираз містить невід'ємні цілі числа, бінарні операції <code>+ - * / ^</code> і круглі дужки. Операція <code>^</code> (степінь) має найвищий пріоритет і є <b>право</b>асоціативною; <code>*</code> і <code>/</code> мають однаковий пріоритет, вищий за <code>+</code> і <code>-</code>; усі вони лівоасоціативні.</p>`,
    input: `Один рядок — коректний вираз. Між токенами можуть бути пробіли.`,
    output: `Вираз в ОПН: числа й операції через один пробіл.`,
    constraints: ['довжина рядка ≤ 10<sup>4</sup>', 'унарних операцій немає'],
    tests: [
      { in: '3+4*2/(1-5)^2', expect: '3 4 2 * 1 5 - 2 ^ / +' },
      { in: '(1 + 2) * (3 + 4)', expect: '1 2 + 3 4 + *' },
      { in: '2^3^2', expect: '2 3 2 ^ ^' },
      '42', '1-2-3', '8/4/2', '((((7))))', '1+2*3-4/5^6', '(5+3)*12/(2^(1+1))', '100 * ( 2 + 12 ) / 14',
      ...Array.from({ length: 4 }, () => randExpr(6, ['+', '-', '*', '/', '^'])),
      randExpr(12, ['+', '-', '*', '/']),
    ],
    explain: ['Приклад з таблиці 4.2 лабораторної роботи.', '', 'Через правоасоціативність спочатку обчислюється 3^2.'],
    solution: String.raw`
#include <cctype>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

//[[
int priority(char op) {
    if (op == '^') return 3;
    if (op == '*' || op == '/') return 2;
    return 1;  // + -
}

//]]
// Вираз у оберненій польській нотації: список чисел і операцій
vector<string> toRPN(const string& s) {
    //{{ return {};
    vector<string> out;
    vector<char> st;
    for (size_t i = 0; i < s.size(); i++) {
        char ch = s[i];
        if (ch == ' ' || ch == '\r') continue;
        if (isdigit((unsigned char)ch)) {
            string num;
            while (i < s.size() && isdigit((unsigned char)s[i])) num += s[i++];
            i--;
            out.push_back(num);
        } else if (ch == '(') {
            st.push_back(ch);
        } else if (ch == ')') {
            while (st.back() != '(') {
                out.push_back(string(1, st.back()));
                st.pop_back();
            }
            st.pop_back();
        } else {
            // лівоасоціативні: виштовхуємо, поки пріоритет на вершині >= поточного;
            // правоасоціативна ^: лише поки строго більший
            while (!st.empty() && st.back() != '(' &&
                   (priority(st.back()) > priority(ch) ||
                    (priority(st.back()) == priority(ch) && ch != '^'))) {
                out.push_back(string(1, st.back()));
                st.pop_back();
            }
            st.push_back(ch);
        }
    }
    while (!st.empty()) {
        out.push_back(string(1, st.back()));
        st.pop_back();
    }
    return out;
    //}}
}

int main() {
    string s;
    getline(cin, s);
    vector<string> rpn = toRPN(s);
    for (size_t i = 0; i < rpn.size(); i++) cout << (i ? " " : "") << rpn[i];
    cout << endl;
    return 0;
}
`,
    idea: `Числа одразу йдуть у вихід. Операцію кладемо в стек, попередньо виштовхнувши у вихід усі операції з вершини стека, які мають більший пріоритет (або рівний — для лівоасоціативних). Відкривна дужка просто кладеться в стек, а закривна виштовхує все до найближчої відкривної. Наприкінці стек вивантажується повністю.`,
    complexity: 'O(n)',
  },

  {
    id: 'eval-rpn',
    variant: 'Алгоритм обчислення виразу в ОПН',
    title: 'Обчислення виразу в ОПН',
    difficulty: 'easy',
    tags: ['стек', 'ОПН'],
    wiki: [{ page: "Польський інверсний запис", match: "оберненій польській нотації" }, { page: "Стек", match: "стек" }],
    statement: `
<p>Обчисліть значення виразу, записаного в оберненій польській нотації.</p>
<p>Алгоритм: якщо черговий елемент — число, кладемо його в стек. Якщо це бінарна операція — дістаємо зі стека два числа <code>b</code> (верхнє) і <code>a</code>, обчислюємо <code>a op b</code> і кладемо результат назад. У кінці в стеку залишиться результат.</p>
<p>Ділення <code>/</code> — цілочисельне з відкиданням дробової частини (як у C++).</p>`,
    input: `Один рядок: невід'ємні цілі числа та операції <code>+ - * /</code>, розділені пробілами.`,
    output: `Значення виразу.`,
    constraints: ['кількість елементів ≤ 10<sup>4</sup>', 'вираз коректний, ділення на нуль немає', 'усі проміжні значення за модулем не перевищують 10<sup>18</sup>'],
    tests: [
      { in: '12 2 3 4 * 10 5 / + * +', expect: '40' },
      { in: '3 4 + 2 *', expect: '14' },
      '5', '1 2 -', '7 2 /', '0 5 - 2 /', '100 7 3 - / 9 *', '2 3 4 5 6 7 8 * * * * * *', '1000000000 1000000000 *',
      '15 7 1 1 + - / 3 * 2 1 1 + + -',
    ],
    explain: ['Приклад 4.1 з лабораторної роботи.'],
    solution: String.raw`
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Значення виразу в оберненій польській нотації
long long evalRPN(const vector<string>& tokens) {
    //{{ return 0;
    vector<long long> st;
    for (const string& tok : tokens) {
        if (tok.size() == 1 && string("+-*/").find(tok[0]) != string::npos) {
            long long b = st.back(); st.pop_back();
            long long a = st.back(); st.pop_back();
            switch (tok[0]) {
                case '+': st.push_back(a + b); break;
                case '-': st.push_back(a - b); break;
                case '*': st.push_back(a * b); break;
                case '/': st.push_back(a / b); break;
            }
        } else {
            st.push_back(stoll(tok));
        }
    }
    return st.back();
    //}}
}

int main() {
    vector<string> tokens;
    string tok;
    while (cin >> tok) tokens.push_back(tok);
    cout << evalRPN(tokens) << endl;
    return 0;
}
`,
    idea: `Класичне обчислення на стеку. Важливо дотримати порядок операндів: першим зі стека дістається <b>правий</b> операнд. Елементи зручно читати через <code>cin &gt;&gt; tok</code> до кінця вводу.`,
    complexity: 'O(n)',
  },

  {
    id: 'expression-integer',
    variant: 'Варіант 1',
    title: 'Перевірка і обчислення цілого виразу',
    difficulty: 'hard',
    tags: ['розбір виразів', 'ОПН', 'обробка помилок'],
    wiki: [{ page: "Польський інверсний запис", match: "ОПН" }, { page: "Низхідний синтаксичний аналіз", match: "рекурсивний спуск" }],
    statement: `
<p>Перевірте правильність введеного виразу та обчисліть його значення.</p>
<p>Операнди — невід'ємні цілі числа (ℕ ∪ {0}). Бінарні операції: <code>+ - * / % ^</code>, унарні: <code>+ -</code>. У виразі можуть бути круглі дужки та пробіли.</p>
${precedenceTable}
<p>Ділення <code>/</code> і остача <code>%</code> — як у C++ (з відкиданням дробової частини). <code>a ^ b</code> — піднесення до степеня, <code>0 ^ 0 = 1</code>.</p>
<p>Вираз вважається <b>помилковим</b>, якщо він синтаксично некоректний (неузгоджені дужки, пропущений операнд, сторонні символи, два числа підряд тощо), містить ділення чи остачу від ділення на нуль або піднесення до від'ємного степеня.</p>`,
    input: `Один рядок — вираз.`,
    output: `Значення виразу або <code>ERROR</code>, якщо вираз помилковий.`,
    constraints: ['довжина рядка ≤ 1000', 'числа у виразі не перевищують 10<sup>9</sup>', 'для коректних виразів усі проміжні результати вміщаються в long long'],
    note: `Рекомендований шлях — за лабораторною: перетворити вираз в ОПН (окремо розпізнаючи унарний мінус, наприклад на початку виразу або після <code>(</code> чи іншої операції), а потім обчислити. Альтернатива — рекурсивний спуск за граматикою.`,
    tests: [
      { in: '2 + 3 * 4', expect: '14' },
      { in: '(1 + 2', expect: 'ERROR' },
      { in: '-2^2 + 10 % 4', expect: '-2' },
      '2^3^2', '7 / 2', '-7 / 2', '-7 % 3', '5 / (3 - 3)', '5 % 0', '2 ^ -1', '0^0', '1 2', '()', '', '3 +', '* 3',
      '((2+3)*(4-1))^2', '--5', '+-+5', '2*-3', '2 - -3', '1 + 2)', '12a', '((((((1))))))', '100000*100000*100000',
      '10 - 2 - 3', '100 / 10 / 5', '2^62', '(2+3)(4)', '3 ^ (1 - 1)',
      ...Array.from({ length: 5 }, () => randExpr(4, ['+', '-', '*', '/', '%'], 9)),
    ],
    explain: ['', 'Не закрита дужка.', '-2^2 = -(2^2) = -4, 10 % 4 = 2.'],
    solution: String.raw`
#include <cctype>
#include <iostream>
#include <string>
using namespace std;

//[[
// Рекурсивний спуск за граматикою:
//   expr  := term (('+'|'-') term)*
//   term  := unary (('*'|'/'|'%') unary)*
//   unary := ('+'|'-') unary | power
//   power := primary ('^' unary)?
//   primary := number | '(' expr ')'
string src;
size_t pos = 0;
bool error = false;

void skip() { while (pos < src.size() && isspace((unsigned char)src[pos])) pos++; }
char peek() { skip(); return pos < src.size() ? src[pos] : '\0'; }

long long ipow(long long b, long long e) {
    long long r = 1;
    while (e > 0) {
        if (e & 1) r *= b;
        e >>= 1;
        if (e) b *= b;
    }
    return r;
}

long long parseExpr();
long long parseUnary();

long long parsePrimary() {
    char c = peek();
    if (isdigit((unsigned char)c)) {
        long long v = 0;
        while (pos < src.size() && isdigit((unsigned char)src[pos])) v = v * 10 + (src[pos++] - '0');
        return v;
    }
    if (c == '(') {
        pos++;
        long long v = parseExpr();
        if (peek() != ')') { error = true; return 0; }
        pos++;
        return v;
    }
    error = true;
    return 0;
}

long long parsePower() {
    long long b = parsePrimary();
    if (!error && peek() == '^') {
        pos++;
        long long e = parseUnary();
        if (error) return 0;
        if (e < 0) { error = true; return 0; }
        return ipow(b, e);
    }
    return b;
}

long long parseUnary() {
    char c = peek();
    if (c == '+') { pos++; return parseUnary(); }
    if (c == '-') { pos++; return -parseUnary(); }
    return parsePower();
}

long long parseTerm() {
    long long v = parseUnary();
    while (!error) {
        char c = peek();
        if (c != '*' && c != '/' && c != '%') break;
        pos++;
        long long r = parseUnary();
        if (error) return 0;
        if (c == '*') v *= r;
        else if (r == 0) { error = true; return 0; }
        else if (c == '/') v /= r;
        else v %= r;
    }
    return v;
}

long long parseExpr() {
    long long v = parseTerm();
    while (!error) {
        char c = peek();
        if (c != '+' && c != '-') break;
        pos++;
        long long r = parseTerm();
        v = (c == '+') ? v + r : v - r;
    }
    return v;
}

//]]
// Обчислює вираз. Повертає false, якщо вираз помилковий; інакше записує значення в result
bool evaluate(const string& expr, long long& result) {
    //{{ return false;
    src = expr;
    pos = 0;
    error = false;
    result = parseExpr();
    if (peek() != '\0') error = true;  // зайві символи після виразу
    return !error;
    //}}
}

int main() {
    string s;
    getline(cin, s);
    long long result;
    if (evaluate(s, result)) cout << result << endl;
    else cout << "ERROR" << endl;
    return 0;
}
`,
    idea: `Кожному рівню пріоритету відповідає своя функція, яка викликає функцію наступного (вищого) рівня. Лівоасоціативні операції обробляються циклом, правоасоціативні (<code>^</code> і унарні) — рекурсією. Будь-яка невідповідність граматиці (неочікуваний символ, відсутня <code>)</code>, залишок рядка після розбору) встановлює прапорець помилки. Розв'язок через ОПН рівносильний, але вимагає акуратно відрізняти унарний мінус від бінарного.`,
    complexity: 'O(n)',
  },

  {
    id: 'expression-variables',
    variant: 'Варіант 6',
    title: 'Вираз з дійсними числами, змінними та функціями',
    difficulty: 'hard',
    tags: ['розбір виразів', 'ОПН', 'map'],
    wiki: [{ page: "Польський інверсний запис" }, { page: "Низхідний синтаксичний аналіз" }],
    statement: `
<p>Перевірте правильність введеного виразу та обчисліть його значення.</p>
<p>Операнди — дійсні числа (наприклад, <code>2</code>, <code>3.14</code>; число завжди починається з цифри) та змінні. <b>Змінна</b> — послідовність латинських літер і цифр, що починається з літери. Бінарні операції: <code>+ - * / ^</code>, унарні: <code>+ -</code>. Функції: <code>sin</code>, <code>cos</code>, <code>exp</code>, <code>ln</code> — після імені функції обов'язково йде аргумент у дужках. Пріоритети такі ж, як у звичайній математиці: <code>^</code> (права асоціативність) вище за унарний мінус, далі <code>* /</code>, далі <code>+ -</code>.</p>
<p>У лабораторній інтерпретатор запитує значення змінних у користувача — тут вони подаються у вхідних даних після виразу.</p>
<p>Вираз помилковий, якщо він синтаксично некоректний, використовує змінну, значення якої не задано, або обчислення неможливе: ділення на нуль, логарифм недодатного числа, результат <code>^</code> не є дійсним числом (наприклад, <code>(-8)^0.5</code>).</p>`,
    input: `У першому рядку — вираз. У другому — число <code>k</code>, кількість змінних. Далі <code>k</code> рядків: ім'я змінної та її значення.`,
    output: `Значення виразу з шістьма знаками після коми, або <code>ERROR</code>.`,
    constraints: ['довжина виразу ≤ 1000', '0 ≤ k ≤ 50', 'імена sin, cos, exp, ln не використовуються як змінні'],
    checker: 'float',
    eps: 1e-6,
    tests: [
      { in: '2 * x + y ^ 2\n2\nx 1.5\ny 3', expect: '12.000000' },
      { in: 'sin(pi / 2) + ln(exp(2))\n1\npi 3.14159265358979', expect: '3.000000' },
      { in: 'a / (b - b)\n2\na 1\nb 2', expect: 'ERROR' },
      '-x^2\n1\nx 3', '2^3^2\n0', 'x1 * x2 - x3\n3\nx1 2\nx2 2.5\nx3 0.25', 'ln(0)\n0', 'ln(-1)\n0', '(-8)^0.5\n0',
      '(-8)^(1/3)\n0', '(-2)^3\n0', 'unknown + 1\n1\nx 5', 'sin x\n1\nx 1', 'cos(0) + exp(1)\n0', '3.5.2 + 1\n0', '.5 + 1\n0',
      '2 * (3 + 4\n0', 'sqrt(4)\n0', 'sin(cos(exp(ln(0.5))))\n0', '((a))\n1\na -2.25', 'speed * time / 3600\n2\nspeed 72.5\ntime 5400',
      '1 / 3\n0', '-(-(-1))\n0', 'x / y\n2\ny 0.0001\nx 1', '2.5 ^ -2\n0', 'x + y\n3\nx 1\ny 2\nz 3', 'x y\n2\nx 1\ny 2', '\n0',
    ],
    explain: ['2·1.5 + 3² = 12.', 'sin(π/2) + ln(e²) = 1 + 2.', 'Ділення на нуль.'],
    solution: String.raw`
#include <cctype>
#include <cmath>
#include <cstdio>
#include <iostream>
#include <map>
#include <string>
using namespace std;

//[[
string src;
size_t pos = 0;
bool error = false;
const map<string, double>* vars;

void skip() { while (pos < src.size() && isspace((unsigned char)src[pos])) pos++; }
char peek() { skip(); return pos < src.size() ? src[pos] : '\0'; }
double fail() { error = true; return 0; }

double parseExpr();
double parseUnary();

double parsePrimary() {
    char c = peek();
    if (isdigit((unsigned char)c)) {
        size_t start = pos;
        while (pos < src.size() && isdigit((unsigned char)src[pos])) pos++;
        if (pos < src.size() && src[pos] == '.') {
            pos++;
            while (pos < src.size() && isdigit((unsigned char)src[pos])) pos++;
        }
        return stod(src.substr(start, pos - start));
    }
    if (isalpha((unsigned char)c)) {
        string name;
        while (pos < src.size() && isalnum((unsigned char)src[pos])) name += src[pos++];
        if (name == "sin" || name == "cos" || name == "exp" || name == "ln") {
            if (peek() != '(') return fail();
            pos++;
            double a = parseExpr();
            if (error || peek() != ')') return fail();
            pos++;
            if (name == "sin") return sin(a);
            if (name == "cos") return cos(a);
            if (name == "exp") return exp(a);
            if (a <= 0) return fail();
            return log(a);
        }
        auto it = vars->find(name);
        if (it == vars->end()) return fail();
        return it->second;
    }
    if (c == '(') {
        pos++;
        double v = parseExpr();
        if (error || peek() != ')') return fail();
        pos++;
        return v;
    }
    return fail();
}

double parsePower() {
    double b = parsePrimary();
    if (!error && peek() == '^') {
        pos++;
        double e = parseUnary();
        if (error) return 0;
        double r = pow(b, e);
        if (!isfinite(r)) return fail();
        return r;
    }
    return b;
}

double parseUnary() {
    char c = peek();
    if (c == '+') { pos++; return parseUnary(); }
    if (c == '-') { pos++; return -parseUnary(); }
    return parsePower();
}

double parseTerm() {
    double v = parseUnary();
    while (!error && (peek() == '*' || peek() == '/')) {
        char op = src[pos++];
        double r = parseUnary();
        if (error) return 0;
        if (op == '*') v *= r;
        else if (r == 0) return fail();
        else v /= r;
    }
    return v;
}

double parseExpr() {
    double v = parseTerm();
    while (!error && (peek() == '+' || peek() == '-')) {
        char op = src[pos++];
        double r = parseTerm();
        v = (op == '+') ? v + r : v - r;
    }
    return v;
}

//]]
// Обчислює вираз зі змінними. Повертає false, якщо вираз помилковий; інакше записує значення в result
bool evaluate(const string& expr, const map<string, double>& variables, double& result) {
    //{{ return false;
    src = expr;
    pos = 0;
    error = false;
    vars = &variables;
    result = parseExpr();
    if (peek() != '\0') error = true;
    return !error;
    //}}
}

int main() {
    string s;
    getline(cin, s);
    int k = 0;
    cin >> k;
    map<string, double> variables;
    for (int i = 0; i < k; i++) {
        string name;
        double value;
        cin >> name >> value;
        variables[name] = value;
    }
    double result;
    if (evaluate(s, variables, result)) printf("%.6f\n", result);
    else printf("ERROR\n");
    return 0;
}
`,
    idea: `Та сама схема рекурсивного спуску, що й для цілих виразів, але з дійсною арифметикою. Ідентифікатор розбираємо повністю, а потім вирішуємо: якщо це ім'я функції — очікуємо аргумент у дужках, інакше шукаємо значення в <code>map</code>. Помилки обчислень (ділення на нуль, <code>ln</code> недодатного, <code>pow</code>, що дає NaN) перетворюємо на <code>ERROR</code>.`,
    complexity: 'O(n log k)',
  },
];
