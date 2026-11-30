const { Gen } = require('../tools/gen');
const g = new Gen(707);

const fileNote = `У лабораторній роботі текст читається з файлу. Тут вміст файлу подається на стандартний вхід — читайте рядки до кінця вводу, наприклад <code>while (getline(cin, line))</code>. Так само можна працювати і з <code>ifstream</code>.`;

const PROSE = [
  'The quick brown fox jumps over the lazy dog near the old river bank.',
  'Programs must be written for people to read, and only incidentally for machines to execute.',
  'A stack is a linear data structure that follows the last in first out principle.',
  'Recursion is a method where the solution depends on solutions to smaller instances of the same problem.',
  'Dynamic programming breaks a problem into overlapping subproblems and stores their results.',
  'Every text file is a sequence of lines, and every line ends with a special marker.',
  'Binary files store data in the same form as it is kept in memory, without any conversion.',
  'Good variable names make code easier to understand than long comments do.',
];

function messy(line) {
  const words = line.split(' ');
  return ' '.repeat(g.int(0, 4)) + words.map((w) => w + ' '.repeat(g.int(1, 4))).join('').trimEnd() + ' '.repeat(g.int(0, 3));
}

function randomWords(n) {
  return Array.from({ length: n }, () => g.word(g.int(1, 9))).join(' ');
}

module.exports = [
  {
    id: 'brackets-check',
    variant: 'Варіант 14',
    title: 'Перевірка дужок у рядках',
    difficulty: 'easy',
    tags: ['рядки', 'стек', 'файли'],
    wiki: [{ page: "Правильна дужкова послідовність" }, { page: "Стек" }],
    statement: `
<p>У текстовому файлі зберігається деяка кількість рядків. Кожен рядок вхідного файлу перевірте на відповідність відкривних і закривних круглих дужок.</p>
<p>Приклад: рядок <code>((abc))(d)()ef</code> є коректним, рядок <code>))a((</code> — некоректним. Рядок без дужок (зокрема порожній) коректний. Інші символи ігноруються.</p>`,
    input: `Кілька рядків тексту до кінця вводу.`,
    output: `Для кожного рядка — <code>YES</code>, якщо дужки в ньому розставлені правильно, інакше <code>NO</code>.`,
    constraints: ['кількість рядків ≤ 1000', 'довжина рядка ≤ 1000'],
    note: fileNote,
    tests: [
      { in: '((abc))(d)()ef\n))a((\n', expect: 'YES\nNO' },
      { in: 'f(x) = (a + b) * (c - d)\n(()\nno brackets here\n', expect: 'YES\nNO\nYES' },
      '()\n)(\n(((())))\n(()())(\n', '(a(b)c)d)e(\n', ')\n(\n', '\n()\n\n', 'if (a > (b + c)) { print(x); }\n',
      Array.from({ length: 200 }, () => g.word(g.int(0, 30), '()()ab')).join('\n') + '\n',
      Array.from({ length: 50 }, () => {
        const d = g.int(1, 400);
        return '('.repeat(d) + 'x' + ')'.repeat(d + g.int(-1, 1));
      }).join('\n') + '\n',
    ],
    solution: String.raw`
#include <iostream>
#include <string>
using namespace std;

// Повертає true, якщо круглі дужки в рядку розставлено правильно
bool isBalanced(const string& line) {
    //{{ return false;
    int balance = 0;
    for (char c : line) {
        if (c == '(') balance++;
        else if (c == ')') {
            if (balance == 0) return false;  // закривна без пари
            balance--;
        }
    }
    return balance == 0;
    //}}
}

int main() {
    string line;
    while (getline(cin, line)) cout << (isBalanced(line) ? "YES" : "NO") << '\n';
    return 0;
}
`,
    idea: `Для одного типу дужок стек вироджується в лічильник відкритих дужок. Рядок коректний, якщо лічильник ніколи не стає від'ємним (закривна дужка без пари) і наприкінці дорівнює нулю.`,
    complexity: 'O(довжини тексту)',
  },

  {
    id: 'right-align',
    variant: 'Варіант 1',
    title: 'Вирівнювання тексту по правому краю',
    difficulty: 'easy',
    tags: ['рядки', 'форматування', 'файли'],
    wiki: [{ page: "Typographic alignment", match: "по правому краю", lang: 'en' }],
    statement: `
<p>Виведіть текст на екран, прибравши зайві пробіли та вирівнявши його по правому краю.</p>
<p>Зайві пробіли — це пробіли на початку і в кінці рядка, а також повторні пробіли між словами (між сусідніми словами має залишитися рівно один пробіл). Ширина вирівнювання <code>W</code> — довжина найдовшого рядка <b>після</b> видалення зайвих пробілів. Кожен рядок доповніть пробілами зліва до довжини <code>W</code>.</p>`,
    input: `Кілька рядків тексту до кінця вводу. Текст складається з латинських літер, цифр, розділових знаків і пробілів.`,
    output: `Ті самі рядки, вирівняні по правому краю. Порожні (після очищення) рядки виводьте порожніми.`,
    constraints: ['кількість рядків ≤ 200', 'довжина рядка ≤ 200'],
    note: fileNote + ` Пробіли в кінці рядків при перевірці ігноруються, а на початку — ні.`,
    checker: 'lines',
    tests: [
      { in: '   Hello    world  \nC++  is fun\n  a\n' },
      { in: 'one\n  two   three  \n' },
      'single line\n', '   \nabc\n', 'x\nxx\nxxx\nxxxx\n', PROSE.map(messy).join('\n') + '\n',
      Array.from({ length: 40 }, () => messy(randomWords(g.int(1, 12)))).join('\n') + '\n',
      `${messy(PROSE[0])}\n\n${messy(PROSE[1])}\n   \n${messy(PROSE[2])}\n`,
    ],
    solution: String.raw`
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

//[[
// прибирає зайві пробіли: розбиваємо на слова і склеюємо через один пробіл
string clean(const string& line) {
    istringstream in(line);
    string word, res;
    while (in >> word) {
        if (!res.empty()) res += ' ';
        res += word;
    }
    return res;
}

//]]
// Рядки без зайвих пробілів, вирівняні по правому краю
vector<string> alignRight(const vector<string>& lines) {
    //{{ return lines;
    vector<string> res;
    size_t width = 0;
    for (const string& line : lines) {
        res.push_back(clean(line));
        width = max(width, res.back().size());
    }
    for (string& s : res)
        if (!s.empty()) s = string(width - s.size(), ' ') + s;
    return res;
    //}}
}

int main() {
    vector<string> lines;
    string line;
    while (getline(cin, line)) lines.push_back(line);
    for (const string& s : alignRight(lines)) cout << s << '\n';
    return 0;
}
`,
    idea: `Ширина вирівнювання відома лише після прочитання всього тексту, тому спершу зберігаємо очищені рядки у векторі (у лабораторній можна двічі пройти файлом). Очищення найпростіше зробити через <code>istringstream</code>: оператор <code>&gt;&gt;</code> сам пропускає будь-яку кількість пробілів між словами.`,
    complexity: 'O(довжини тексту)',
  },

  {
    id: 'mirror-words',
    variant: 'Варіант 7',
    title: 'Дзеркальні слова',
    difficulty: 'medium',
    tags: ['рядки', 'set', 'файли'],
    wiki: [{ page: "Паліндром", match: "паліндром" }],
    statement: `
<p>Знайдіть у тексті всі пари дзеркальних слів, наприклад <code>abcde</code> і <code>edcba</code>, та виведіть їх на екран.</p>
<p><b>Слово</b> — максимальна послідовність латинських літер; регістр не враховується (слова переводяться в нижній регістр). Слово-паліндром (наприклад, <code>level</code>) не утворює пари саме з собою. Кожну пару виводьте один раз.</p>`,
    input: `Текст до кінця вводу.`,
    output: `Кожну пару — в окремому рядку у вигляді <code>w r</code>, де <code>w &lt; r</code> лексикографічно і <code>r</code> — розворот <code>w</code>. Пари впорядкуйте за зростанням <code>w</code>. Якщо пар немає, виведіть <code>NONE</code>.`,
    constraints: ['довжина тексту ≤ 10<sup>5</sup> символів'],
    note: fileNote,
    tests: [
      { in: 'Was it a rat I saw? No, it was a star.\nLive and evil: stop the pots!\n', expect: 'evil live\npots stop\nsaw was' },
      { in: 'Level noon racecar: no pairs here.\n', expect: 'NONE' },
      'abcde and EDCBA\n', 'god dog Dog GOD\n', 'ab ba ab ba\n', 'a b c\n', 'Stressed desserts, deliver reviled diaper repaid.\n',
      PROSE.join('\n') + '\n',
      Array.from({ length: 300 }, () => {
        const w = g.word(g.int(2, 4), 'abc');
        return g.next() < 0.5 ? w : w.split('').reverse().join('').toUpperCase();
      }).join(' ') + '\n',
      Array.from({ length: 2000 }, () => g.word(g.int(1, 6), 'abcdefg') + g.pick([' ', ', ', '. ', '!\n', ' - '])).join('') + '\n',
    ],
    solution: String.raw`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <iterator>
#include <set>
#include <string>
#include <utility>
#include <vector>
using namespace std;

// Усі пари дзеркальних слів {w, r}, w < r, упорядковані за w
vector<pair<string, string>> mirrorPairs(const string& text) {
    //{{ return {};
    set<string> words;
    string cur;
    for (char c : text + ' ') {
        if (isalpha((unsigned char)c)) {
            cur += (char)tolower((unsigned char)c);
        } else if (!cur.empty()) {
            words.insert(cur);
            cur.clear();
        }
    }
    vector<pair<string, string>> res;
    for (const string& w : words) {
        string r(w.rbegin(), w.rend());
        if (w < r && words.count(r)) res.push_back({w, r});  // w < r відсіює паліндроми і дублікати пар
    }
    return res;
    //}}
}

int main() {
    string text((istreambuf_iterator<char>(cin)), istreambuf_iterator<char>());
    vector<pair<string, string>> pairs = mirrorPairs(text);
    if (pairs.empty()) cout << "NONE\n";
    for (auto& p : pairs) cout << p.first << ' ' << p.second << '\n';
    return 0;
}
`,
    idea: `Виділяємо слова посимвольно і складаємо в <code>set</code> — це одразу прибирає повтори й упорядковує слова. Далі для кожного слова перевіряємо, чи є в множині його розворот. Умова <code>w &lt; r</code> водночас відкидає паліндроми (там <code>w = r</code>) і гарантує, що кожна пара виведеться один раз.`,
    complexity: 'O(L log L), L — довжина тексту',
  },

  {
    id: 'justify-text',
    variant: 'Варіант 3',
    title: 'Вирівнювання тексту по ширині',
    difficulty: 'hard',
    tags: ['рядки', 'жадібний алгоритм', 'форматування'],
    wiki: [{ page: "Typographic alignment", match: "по ширині", lang: 'en' }],
    statement: `
<p>Виведіть текст на екран, вирівнявши його по ширині <code>W</code> шляхом дописування пробілів між словами.</p>
<p><b>Слово</b> — максимальна послідовність символів без пробілів (розділові знаки входять у слово). Розбиття на рядки жадібне: у рядок поміщається якомога більше слів, якщо між ними ставити по одному пробілу.</p>
<ul>
<li>Кожен рядок, крім останнього, має довжину рівно <code>W</code>: додаткові пробіли розподіляються між словами якомога рівномірніше, а якщо порівну не виходить — лівіші проміжки отримують на один пробіл більше.</li>
<li>Рядок з одного слова вирівнюється по лівому краю.</li>
<li>Останній рядок вирівнюється по лівому краю: слова через один пробіл.</li>
</ul>`,
    input: `У першому рядку — ширина <code>W</code>. Далі — текст до кінця вводу (розбиття на рядки у вхідному тексті не має значення).`,
    output: `Вирівняний текст.`,
    constraints: ['10 ≤ W ≤ 100', 'довжина кожного слова не перевищує W', 'текст містить хоча б одне слово'],
    note: fileNote + ` Пробіли в кінці рядків при перевірці ігноруються.`,
    checker: 'lines',
    tests: [
      { in: '16\nThis is an example of text justification.\n' },
      { in: '20\nWhat must be acknowledgment shall be\n' },
      '10\nhello\n', '12\naaaaaaaaaaaa b c\n', '30\n' + PROSE.slice(0, 3).join('\n') + '\n', '45\n' + PROSE.map(messy).join('\n') + '\n',
      '80\n' + PROSE.join(' ') + '\n', '10\n' + randomWords(80) + '\n', '25\n' + randomWords(300) + '\n', '100\n' + randomWords(1500) + '\n',
    ],
    explain: ['Перші два рядки розширено до 16 символів; останній рядок — без додаткових пробілів.'],
    solution: String.raw`
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Рядки тексту, вирівняного по ширині width
vector<string> justify(const vector<string>& words, int width) {
    //{{ return {};
    vector<string> lines;
    size_t i = 0;
    while (i < words.size()) {
        // жадібно набираємо слова [i, j] у поточний рядок
        size_t j = i, len = words[i].size();
        while (j + 1 < words.size() && len + 1 + words[j + 1].size() <= (size_t)width) {
            j++;
            len += 1 + words[j].size();
        }
        string line;
        if (j + 1 == words.size() || i == j) {
            for (size_t k = i; k <= j; k++) line += words[k] + (k < j ? " " : "");
        } else {
            size_t gaps = j - i;
            size_t spaces = width - (len - gaps);  // len містить по одному пробілу на проміжок
            for (size_t k = i; k < j; k++) {
                size_t extra = (k - i < spaces % gaps) ? 1 : 0;
                line += words[k] + string(spaces / gaps + extra, ' ');
            }
            line += words[j];
        }
        lines.push_back(line);
        i = j + 1;
    }
    return lines;
    //}}
}

int main() {
    int width;
    cin >> width;
    vector<string> words;
    string w;
    while (cin >> w) words.push_back(w);
    for (const string& line : justify(words, width)) cout << line << '\n';
    return 0;
}
`,
    idea: `Спершу розбиваємо текст на слова (<code>cin &gt;&gt;</code> ігнорує переноси рядків). Жадібно набираємо рядок, поки наступне слово поміщається з одним пробілом. Для вирівнювання рахуємо загальну кількість пробілів <code>S = W − (сума довжин слів)</code> і ділимо її на кількість проміжків <code>G</code>: кожен проміжок отримує <code>S / G</code> пробілів, а перші <code>S mod G</code> — ще по одному.`,
    complexity: 'O(довжини тексту)',
  },
];
