const { Gen } = require('../tools/gen');
const g = new Gen(505);

function grid(n, m, colors) {
  return Array.from({ length: n }, () => Array.from({ length: m }, () => g.pick(colors)).join('')).join('\n');
}

module.exports = [
  {
    id: 'fibonacci',
    variant: 'Варіант 1',
    title: 'Числа Фібоначчі',
    difficulty: 'easy',
    tags: ['рекурсія', 'мемоізація'],
    wiki: [{ page: "Послідовність Фібоначчі", match: "послідовності Фібоначчі" }, { page: "Мемоїзація", match: "мемоізація" }],
    statement: `
<p>Напишіть рекурсивну програму обчислення <code>n</code>-го члена послідовності Фібоначчі:</p>
<p class="formula">F<sub>0</sub> = 0, &nbsp; F<sub>1</sub> = 1, &nbsp; F<sub>n</sub> = F<sub>n−1</sub> + F<sub>n−2</sub></p>`,
    input: `Одне ціле число <code>n</code>.`,
    output: `Значення <code>F<sub>n</sub></code>.`,
    constraints: ['0 ≤ n ≤ 90'],
    note: `Пряма рекурсія робить експоненційну кількість викликів і вже для <code>n ≈ 50</code> не вкладеться в ліміт часу. Запам'ятовуйте обчислені значення (мемоізація).`,
    tests: [
      { in: '10', expect: '55' },
      { in: '1', expect: '1' },
      { in: '0', expect: '0' },
      '2', '20', '45', '50', '70', '89', { in: '90', expect: '2880067194370816120' },
    ],
    solution: String.raw`
#include <iostream>
using namespace std;

//[[
long long memo[91];

//]]
// n-й член послідовності Фібоначчі
long long fib(int n) {
    //{{ return 0;
    if (n < 2) return n;
    if (memo[n] != 0) return memo[n];
    return memo[n] = fib(n - 1) + fib(n - 2);
    //}}
}

int main() {
    int n;
    cin >> n;
    cout << fib(n) << endl;
    return 0;
}
`,
    idea: `Рекурсія без запам'ятовування обчислює одні й ті самі значення багато разів: кількість викликів росте як самі числа Фібоначчі (~1.6ⁿ). Якщо зберігати вже обчислені <code>F<sub>k</sub></code> у масиві, кожне значення рахується один раз, і загальна кількість викликів стає лінійною. <code>F<sub>90</sub></code> ще вміщається в <code>long long</code>.`,
    complexity: 'O(n)',
  },

  {
    id: 'continued-fraction',
    variant: 'Варіанти 2–3',
    title: 'Ланцюговий дріб',
    difficulty: 'easy',
    tags: ['рекурсія', 'дійсні числа'],
    wiki: [{ page: "Ланцюговий дріб", match: "Ланцюговий дріб" }],
    statement: `
<p><b>Ланцюговий дріб</b> — це математичний вираз вигляду</p>
<p class="formula">a<sub>0</sub> + b<sub>1</sub> / (a<sub>1</sub> + b<sub>2</sub> / (a<sub>2</sub> + … + b<sub>n</sub> / a<sub>n</sub>))</p>
<p>Послідовності <code>a = {a<sub>0</sub>, …, a<sub>n</sub>}</code> та <code>b = {b<sub>1</sub>, …, b<sub>n</sub>}</code> задаються користувачем. Обчисліть значення ланцюгового дробу рекурсивно.</p>`,
    input: `У першому рядку — число <code>n</code>. У другому — <code>n + 1</code> дійсних чисел <code>a<sub>0</sub> … a<sub>n</sub></code>. У третьому — <code>n</code> дійсних чисел <code>b<sub>1</sub> … b<sub>n</sub></code> (при <code>n = 0</code> рядок порожній).`,
    output: `Значення дробу з шістьма знаками після коми.`,
    constraints: ['0 ≤ n ≤ 100', 'жоден знаменник не дорівнює нулю'],
    checker: 'float',
    eps: 1e-6,
    tests: [
      { in: '2\n1 2 2\n1 1', expect: '1.400000' },
      { in: '0\n3.5\n', expect: '3.500000' },
      `30\n${Array(31).fill(1).join(' ')}\n${Array(30).fill(1).join(' ')}`,
      `40\n1 ${Array(40).fill(2).join(' ')}\n${Array(40).fill(1).join(' ')}`,
      `100\n3 ${Array(100).fill(6).join(' ')}\n${Array.from({ length: 100 }, (_, i) => (2 * i + 1) ** 2).join(' ')}`,
      '1\n0 4\n1', '3\n1 -2 3 -4\n5 6 7', '4\n0.5 1.5 2.5 3.5 4.5\n-1 2 -3 4',
      `10\n${g.ints(11, 1, 9).join(' ')}\n${g.ints(10, 1, 9).join(' ')}`,
    ],
    explain: ['1 + 1/(2 + 1/2) = 1 + 2/5 = 1.4.'],
    solution: String.raw`
#include <cstdio>
#include <iostream>
#include <vector>
using namespace std;

// Значення «хвоста» дробу, що починається з a[i]: a[i] + b[i+1] / (a[i+1] + ...)
// a[0..n], b[1..n] (b[0] не використовується)
double continuedFraction(const vector<double>& a, const vector<double>& b, int i) {
    //{{ return 0;
    int n = a.size() - 1;
    if (i == n) return a[n];
    return a[i] + b[i + 1] / continuedFraction(a, b, i + 1);
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<double> a(n + 1), b(n + 1);
    for (int i = 0; i <= n; i++) cin >> a[i];
    for (int i = 1; i <= n; i++) cin >> b[i];
    printf("%.6f\n", continuedFraction(a, b, 0));
    return 0;
}
`,
    idea: `Ланцюговий дріб визначається рекурсивно: <code>cf(i) = a<sub>i</sub> + b<sub>i+1</sub> / cf(i + 1)</code>, а <code>cf(n) = a<sub>n</sub></code>. Глибина рекурсії дорівнює <code>n</code>. Тести містять відомі розклади: золотий перетин (усі одиниці), <code>√2</code> та <code>π</code>.`,
    complexity: 'O(n)',
  },

  {
    id: 'binomial-recursive',
    variant: 'Варіант 4',
    title: 'Біноміальні коефіцієнти',
    difficulty: 'easy',
    tags: ['рекурсія', 'мемоізація', 'комбінаторика'],
    wiki: [{ page: "Біноміальний коефіцієнт", match: "біноміального коефіцієнта" }, { page: "Трикутник Паскаля" }],
    statement: `
<p>Напишіть рекурсивну програму обчислення біноміального коефіцієнта <code>C(n, k)</code>, використовуючи правило додавання</p>
<p class="formula">C(n, k) = C(n − 1, k − 1) + C(n − 1, k)</p>
<p>та початкові умови <code>C(n, 0) = C(n, n) = 1</code> для всіх <code>n</code>.</p>`,
    input: `Два цілих числа <code>n</code> і <code>k</code>.`,
    output: `Значення <code>C(n, k)</code>.`,
    constraints: ['0 ≤ k ≤ n ≤ 66'],
    note: `Без мемоізації кількість викликів дорівнює приблизно 2·C(n, k) — для <code>C(66, 33)</code> це ~10¹⁹.`,
    tests: [
      { in: '5 2', expect: '10' },
      { in: '10 0', expect: '1' },
      '0 0', '1 1', '20 10', '30 15', '50 25', '60 30', '66 33', '66 1', '66 65', '40 7',
    ],
    solution: String.raw`
#include <iostream>
using namespace std;

//[[
long long memo[67][67];

//]]
// Біноміальний коефіцієнт C(n, k)
long long C(int n, int k) {
    //{{ return 0;
    if (k == 0 || k == n) return 1;
    if (memo[n][k] != 0) return memo[n][k];
    return memo[n][k] = C(n - 1, k - 1) + C(n - 1, k);
    //}}
}

int main() {
    int n, k;
    cin >> n >> k;
    cout << C(n, k) << endl;
    return 0;
}
`,
    idea: `Пряма реалізація формули Паскаля з таблицею вже обчислених значень. Кожна пара <code>(n, k)</code> обчислюється не більше одного разу, тож викликів не більше ніж n·k. <code>C(66, 33) ≈ 7.2·10¹⁸</code> — найбільший центральний коефіцієнт, що вміщається в <code>long long</code>.`,
    complexity: 'O(n · k)',
  },

  {
    id: 'permutations',
    variant: 'Варіант 6, вибраний алгоритм 3',
    title: 'Усі перестановки',
    difficulty: 'medium',
    tags: ['рекурсія', 'перебір'],
    wiki: [{ page: "Перестановка", match: "перестановок" }, { page: "Лексикографічний порядок", match: "лексикографічному порядку" }],
    statement: `
<p>Напишіть рекурсивну програму генерації всіх перестановок чисел <code>1, 2, …, N</code>.</p>
<p>Перестановки потрібно вивести в <b>лексикографічному порядку</b>. Зверніть увагу: алгоритм з обмінами з лабораторної роботи генерує всі перестановки, але не в цьому порядку.</p>`,
    input: `Одне натуральне число <code>N</code>.`,
    output: `Усі <code>N!</code> перестановок, кожну в окремому рядку, числа через пробіл.`,
    constraints: ['1 ≤ N ≤ 6'],
    tests: [
      { in: '3', expect: '1 2 3\n1 3 2\n2 1 3\n2 3 1\n3 1 2\n3 2 1' },
      { in: '1', expect: '1' },
      '2', '4', '5', '6',
    ],
    solution: String.raw`
#include <iostream>
#include <vector>
using namespace std;

//[[
void generate(int n, vector<int>& perm, vector<bool>& used, vector<vector<int>>& out) {
    if ((int)perm.size() == n) {
        out.push_back(perm);
        return;
    }
    for (int v = 1; v <= n; v++) {  // перебір у порядку зростання дає лексикографічний порядок
        if (used[v]) continue;
        used[v] = true;
        perm.push_back(v);
        generate(n, perm, used, out);
        perm.pop_back();
        used[v] = false;
    }
}

//]]
// Усі перестановки чисел 1..n у лексикографічному порядку
vector<vector<int>> permutations(int n) {
    //{{ return {};
    vector<vector<int>> out;
    vector<int> perm;
    vector<bool> used(n + 1, false);
    generate(n, perm, used, out);
    return out;
    //}}
}

int main() {
    int n;
    cin >> n;
    for (const vector<int>& p : permutations(n)) {
        for (size_t i = 0; i < p.size(); i++) cout << (i ? " " : "") << p[i];
        cout << '\n';
    }
    return 0;
}
`,
    idea: `Заповнюємо позиції зліва направо. На кожній позиції пробуємо всі ще не використані числа в порядку зростання, позначаючи їх у масиві <code>used</code>, і після рекурсивного виклику знімаємо позначку (повернення). Оскільки менші числа на ранніх позиціях пробуються першими, перестановки виходять у лексикографічному порядку.`,
    complexity: 'O(N · N!)',
  },

  {
    id: 'wildcard-match',
    variant: 'Варіант 7',
    title: 'Відповідність рядка масці',
    difficulty: 'medium',
    tags: ['рекурсія', 'рядки', 'мемоізація'],
    wiki: [{ page: "Matching wildcards", match: "масці", lang: 'en' }],
    statement: `
<p>Напишіть програму перевірки, чи задовольняє рядок масці. Символ <code>?</code> у масці означає довільний символ, а <code>*</code> — послідовність довільних символів будь-якої (можливо, нульової) довжини. Усі інші символи маски мають збігатися з символами рядка.</p>
<p>Приклад: рядок <code>12345</code> задовольняє масці <code>?2*5*</code>.</p>`,
    input: `Два рядки: рядок <code>s</code> і маска <code>p</code>. Рядки не містять пробілів, рядок <code>s</code> не містить символів <code>?</code> і <code>*</code>.`,
    output: `<code>YES</code>, якщо рядок задовольняє масці, інакше <code>NO</code>.`,
    constraints: ['1 ≤ |s|, |p| ≤ 1000'],
    note: `Наївна рекурсія з перебором довжини, яку «з'їдає» кожна зірочка, працює експоненційно на масках на кшталт <code>*a*a*a*a*b</code>. Запам'ятовуйте результати для пар (позиція в рядку, позиція в масці).`,
    tests: [
      { in: '12345\n?2*5*', expect: 'YES' },
      { in: 'abc\na?d', expect: 'NO' },
      { in: 'hello\n*', expect: 'YES' },
      'abc\nabc', 'abc\nab', 'ab\nabc', 'abcde\n*c*', 'abcde\n*f*', 'aaaa\n?????', 'aaaa\n????', 'x\n***x***', 'mississippi\nm*iss*ppi',
      'mississippi\nm*iss*pi?', `${'a'.repeat(1000)}\n${'*a'.repeat(400)}*b`, `${'a'.repeat(999)}b\n${'*a'.repeat(400)}*b`,
      `${g.word(800, 'ab')}\n*${g.word(5, 'ab')}*?*${g.word(4, 'ab')}*`, `${g.word(1000, 'xy')}\n${g.word(500, 'xy?*')}`,
    ],
    solution: String.raw`
#include <iostream>
#include <string>
#include <vector>
using namespace std;

//[[
// memo[i][j]: -1 — ще не обчислено; чи підходить суфікс s[i..] під суфікс маски p[j..]
bool match(const string& s, const string& p, size_t i, size_t j, vector<vector<signed char>>& memo) {
    if (j == p.size()) return i == s.size();
    signed char& m = memo[i][j];
    if (m != -1) return m;
    bool res;
    if (p[j] == '*')
        res = match(s, p, i, j + 1, memo) || (i < s.size() && match(s, p, i + 1, j, memo));  // * порожня або з'їдає ще символ
    else
        res = i < s.size() && (p[j] == '?' || p[j] == s[i]) && match(s, p, i + 1, j + 1, memo);
    m = res;
    return res;
}

//]]
// Повертає true, якщо рядок s задовольняє масці p
bool isMatch(const string& s, const string& p) {
    //{{ return false;
    vector<vector<signed char>> memo(s.size() + 1, vector<signed char>(p.size() + 1, -1));
    return match(s, p, 0, 0, memo);
    //}}
}

int main() {
    string s, p;
    cin >> s >> p;
    cout << (isMatch(s, p) ? "YES" : "NO") << endl;
    return 0;
}
`,
    idea: `Функція <code>match(i, j)</code> відповідає на питання, чи підходить суфікс рядка з позиції <code>i</code> під суфікс маски з позиції <code>j</code>. Зірочка або відповідає порожньому рядку (<code>j + 1</code>), або поглинає ще один символ і залишається на місці (<code>i + 1</code>). Мемоізація по парах <code>(i, j)</code> гарантує, що кожен стан обчислюється один раз.`,
    complexity: 'O(|s| · |p|)',
  },

  {
    id: 'flood-fill',
    variant: 'Варіант 8',
    title: 'Заливка області',
    difficulty: 'medium',
    tags: ['рекурсія', 'DFS', 'двовимірні масиви'],
    wiki: [{ page: "Flood fill", match: "заливки області", lang: 'en' }, { page: "Пошук у глибину" }],
    statement: `
<p>Напишіть рекурсивну програму заливки області кольором <code>A</code>.</p>
<p>Поле — прямокутна таблиця клітинок, колір кожної позначено цифрою. <b>Область</b> — множина клітинок того самого кольору, що й початкова, до яких можна дійти від початкової, переходячи між сусідніми по стороні клітинками цього кольору. Межа області — клітинки з іншим кольором (або край поля).</p>`,
    input: `У першому рядку — розміри поля <code>n m</code>. Далі <code>n</code> рядків по <code>m</code> цифр без пробілів. В останньому рядку — координати початкової клітинки <code>r c</code> (нумерація з 1) і новий колір <code>A</code> (цифра).`,
    output: `Поле після заливки в тому самому форматі (без рядка з розмірами).`,
    constraints: ['1 ≤ n, m ≤ 50'],
    tests: [
      { in: '4 5\n11000\n10010\n11010\n00011\n1 1 7', expect: '77000\n70010\n77010\n00011' },
      { in: '3 3\n000\n010\n000\n1 1 5', expect: '555\n515\n555' },
      '1 1\n3\n1 1 3', '1 1\n3\n1 1 9', '3 4\n1111\n1111\n1111\n2 3 0', '3 3\n101\n010\n101\n2 2 4',
      '5 5\n12121\n21212\n12121\n21212\n12121\n3 3 8', `50 50\n${'0'.repeat(50).concat('\n').repeat(50).trim()}\n25 25 1`,
      `50 50\n${grid(50, 50, ['0', '0', '1'])}\n1 1 7`, `40 30\n${grid(40, 30, ['0', '1', '2'])}\n20 15 9`,
      `50 50\n${Array.from({ length: 50 }, (_, i) => (i % 4 === 1 ? '0'.repeat(49) + '1' : i % 4 === 3 ? '1' + '0'.repeat(49) : '0'.repeat(50))).join('\n')}\n1 1 5`,
    ],
    explain: ['Залито верхню ліву область з одиниць. Одиниці праворуч не з\'єднані з нею по стороні.'],
    solution: String.raw`
#include <iostream>
#include <string>
#include <vector>
using namespace std;

//[[
void fill(vector<string>& field, int r, int c, char from, char to) {
    if (r < 0 || r >= (int)field.size() || c < 0 || c >= (int)field[r].size() || field[r][c] != from) return;
    field[r][c] = to;
    fill(field, r + 1, c, from, to);
    fill(field, r - 1, c, from, to);
    fill(field, r, c + 1, from, to);
    fill(field, r, c - 1, from, to);
}

//]]
// Заливає кольором color область, що містить клітинку (r, c) (нумерація з 0)
void floodFill(vector<string>& field, int r, int c, char color) {
    //{{
    char from = field[r][c];
    if (from != color) fill(field, r, c, from, color);  // інакше рекурсія не зупиниться
    //}}
}

int main() {
    int n, m;
    cin >> n >> m;
    vector<string> field(n);
    for (auto& row : field) cin >> row;
    int r, c;
    char color;
    cin >> r >> c >> color;
    floodFill(field, r - 1, c - 1, color);
    for (auto& row : field) cout << row << '\n';
    return 0;
}
`,
    idea: `Пошук у глибину: перефарбовуємо клітинку й рекурсивно запускаємося від чотирьох сусідів. Виклик одразу повертається, якщо вийшли за межі або клітинка іншого кольору. Важливий крайній випадок — новий колір збігається зі старим: тоді перефарбована клітинка знову «підходить», і рекурсія стає нескінченною. Глибина рекурсії може сягати n·m = 2500.`,
    complexity: 'O(n · m)',
  },

  {
    id: 'dyck-words',
    variant: 'Варіант 16',
    title: 'Слова Діка',
    difficulty: 'medium',
    tags: ['рекурсія', 'генерація', 'дужкові послідовності'],
    wiki: [{ page: "Dyck language", match: "Словом Діка", lang: 'en' }, { page: "Catalan number", lang: 'en' }],
    statement: `
<p><b>Словом Діка</b> називається слово в алфавіті <code>{0, 1}</code>, що задовольняє такі вимоги:</p>
<ol>
<li>воно містить однакову кількість символів <code>0</code> та <code>1</code>;</li>
<li>будь-який його префікс (початок) містить символів <code>1</code> не більше, ніж символів <code>0</code>.</li>
</ol>
<p>Якщо замінити <code>0</code> на <code>(</code>, а <code>1</code> на <code>)</code>, слова Діка стануть правильними дужковими послідовностями.</p>
<p>Напишіть рекурсивну програму, що знаходить усі слова Діка довжини <code>2n</code>.</p>`,
    input: `Одне натуральне число <code>n</code>.`,
    output: `Усі слова Діка довжини <code>2n</code> у лексикографічному порядку, кожне в окремому рядку.`,
    constraints: ['1 ≤ n ≤ 8'],
    tests: [
      { in: '2', expect: '0011\n0101' },
      { in: '3', expect: '000111\n001011\n001101\n010011\n010101' },
      '1', '4', '5', '6', '7', '8',
    ],
    solution: String.raw`
#include <iostream>
#include <string>
#include <vector>
using namespace std;

//[[
void generate(int n, int zeros, int ones, string& word, vector<string>& out) {
    if (zeros == n && ones == n) {
        out.push_back(word);
        return;
    }
    if (zeros < n) {  // спершу 0 — так слова йдуть у лексикографічному порядку
        word.push_back('0');
        generate(n, zeros + 1, ones, word, out);
        word.pop_back();
    }
    if (ones < zeros) {  // 1 можна дописати, лише якщо префікс залишиться правильним
        word.push_back('1');
        generate(n, zeros, ones + 1, word, out);
        word.pop_back();
    }
}

//]]
// Усі слова Діка довжини 2n у лексикографічному порядку
vector<string> dyckWords(int n) {
    //{{ return {};
    vector<string> out;
    string word;
    generate(n, 0, 0, word, out);
    return out;
    //}}
}

int main() {
    int n;
    cin >> n;
    for (const string& w : dyckWords(n)) cout << w << '\n';
    return 0;
}
`,
    idea: `Будуємо слово по символу. <code>0</code> можна дописати, поки нулів менше за <code>n</code>; <code>1</code> — лише якщо одиниць поки менше, ніж нулів (інакше порушиться умова на префікс). Так ми ніколи не генеруємо неправильних слів, і кількість листків рекурсії дорівнює числу Каталана C<sub>n</sub> (для n = 8 це 1430).`,
    complexity: 'O(n · Cₙ)',
  },

  {
    id: 'knight-paths',
    variant: 'Варіант 15',
    title: 'Шляхи коня',
    difficulty: 'hard',
    tags: ['рекурсія', 'пошук з поверненням'],
    wiki: [{ page: "Knight's tour", lang: 'en' }, { page: "Пошук з вертанням" }],
    statement: `
<p>Напишіть рекурсивну програму, що знаходить кількість шляхів коня на шаховому полі розміром <code>n × m</code> з клітинки <code>(1, 1)</code> у клітинку <code>(n, m)</code>, причому кінь не може повторювати клітинки в маршруті.</p>
<p>Кінь ходить буквою «Г»: на дві клітинки в одному напрямку і на одну — в перпендикулярному. Маршрут закінчується, щойно кінь потрапив у клітинку <code>(n, m)</code>.</p>`,
    input: `Два натуральних числа <code>n</code> і <code>m</code>.`,
    output: `Кількість різних маршрутів. Для поля 1 × 1 вважаємо, що маршрут один (порожній).`,
    constraints: ['1 ≤ n, m ≤ 5'],
    tests: [
      '3 3',
      { in: '2 3', expect: '1' },
      '1 1', '1 5', '3 4', '4 3', '4 4', '3 5', '4 5', '5 4', '2 5', { in: '5 5', expect: '88920' },
    ],
    explain: ['', 'Єдиний маршрут — один хід (1, 1) → (2, 3).'],
    solution: String.raw`
#include <iostream>
#include <vector>
using namespace std;

//[[
const int dr[8] = {1, 2, 2, 1, -1, -2, -2, -1};
const int dc[8] = {2, 1, -1, -2, -2, -1, 1, 2};

long long dfs(int n, int m, int r, int c, vector<vector<bool>>& visited) {
    if (r == n - 1 && c == m - 1) return 1;
    visited[r][c] = true;
    long long total = 0;
    for (int d = 0; d < 8; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr >= 0 && nr < n && nc >= 0 && nc < m && !visited[nr][nc]) total += dfs(n, m, nr, nc, visited);
    }
    visited[r][c] = false;  // повернення: клітинка знову вільна для інших маршрутів
    return total;
}

//]]
// Кількість маршрутів коня з (1, 1) у (n, m) без повторення клітинок
long long countPaths(int n, int m) {
    //{{ return 0;
    vector<vector<bool>> visited(n, vector<bool>(m, false));
    return dfs(n, m, 0, 0, visited);
    //}}
}

int main() {
    int n, m;
    cin >> n >> m;
    cout << countPaths(n, m) << endl;
    return 0;
}
`,
    idea: `Класичний пошук з поверненням: позначаємо клітинку як відвідану, перебираємо всі 8 ходів у вільні клітинки, рекурсивно рахуємо кількість маршрутів, а виходячи з клітинки, знімаємо позначку. Кількість простих шляхів росте дуже швидко: для 5 × 5 їх 88 920, а для 5 × 6 — вже понад чотири мільйони.`,
    complexity: 'експоненційна',
  },
];
