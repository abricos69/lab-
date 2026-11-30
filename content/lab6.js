const { Gen } = require('../tools/gen');
const g = new Gen(606);

const arr = (n, a, b) => `${n}\n${g.ints(n, a, b).join(' ')}`;

// --- Судоку: генерація задач з єдиним розв'язком ---
function sudokuCount(cells, limit) {
  const rows = new Array(9).fill(0), cols = new Array(9).fill(0), boxes = new Array(9).fill(0);
  const empty = [];
  for (let i = 0; i < 81; i++) {
    const v = cells[i];
    if (v) {
      const bit = 1 << v, r = (i / 9) | 0, c = i % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
      if (rows[r] & bit || cols[c] & bit || boxes[b] & bit) return 0;
      rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
    } else empty.push(i);
  }
  let count = 0;
  (function rec(k) {
    if (count >= limit) return;
    if (k === empty.length) { count++; return; }
    // евристика: клітинка з найменшою кількістю варіантів
    let best = k, bestN = 10;
    for (let t = k; t < empty.length; t++) {
      const i = empty[t], r = (i / 9) | 0, c = i % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
      const used = rows[r] | cols[c] | boxes[b];
      let n = 0;
      for (let v = 1; v <= 9; v++) if (!(used & (1 << v))) n++;
      if (n < bestN) { bestN = n; best = t; }
    }
    [empty[k], empty[best]] = [empty[best], empty[k]];
    const i = empty[k], r = (i / 9) | 0, c = i % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
    for (let v = 1; v <= 9; v++) {
      const bit = 1 << v;
      if ((rows[r] | cols[c] | boxes[b]) & bit) continue;
      rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
      rec(k + 1);
      rows[r] &= ~bit; cols[c] &= ~bit; boxes[b] &= ~bit;
    }
    [empty[k], empty[best]] = [empty[best], empty[k]];
  })(0);
  return count;
}

function makeSudoku(minClues) {
  const digits = g.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const order = (groups) => g.shuffle([0, 1, 2]).flatMap((b) => g.shuffle([0, 1, 2]).map((x) => b * 3 + x));
  const rs = order(), cs = order();
  const cells = [];
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++) {
      const R = rs[r], C = cs[c];
      cells.push(digits[(R * 3 + ((R / 3) | 0) + C) % 9]);
    }
  let clues = 81;
  for (const i of g.shuffle([...Array(81).keys()])) {
    if (clues <= minClues) break;
    const v = cells[i];
    cells[i] = 0;
    if (sudokuCount(cells, 2) !== 1) cells[i] = v;
    else clues--;
  }
  return cells;
}

const sudokuText = (cells) => Array.from({ length: 9 }, (_, r) => cells.slice(r * 9, r * 9 + 9).join('')).join('\n');
const fromString = (s) => s.split('').map(Number);

module.exports = [
  {
    id: 'levenshtein',
    variant: 'Приклад з лабораторної',
    title: 'Відстань Левенштейна',
    difficulty: 'easy',
    tags: ['динамічне програмування', 'рядки'],
    wiki: [{ page: "Відстань Левенштейна", match: "Відстань Левенштейна" }, { page: "Динамічне програмування" }],
    statement: `
<p><b>Відстань Левенштейна</b> — міра відмінності двох рядків: мінімальна кількість операцій вставки, видалення та заміни одного символу, необхідних, щоб перетворити один рядок на інший.</p>
<p>Обчисліть відстань Левенштейна між рядками <code>a</code> і <code>b</code>.</p>`,
    input: `Два рядки <code>a</code> і <code>b</code>, кожен в окремому рядку. Рядки складаються з латинських літер і цифр.`,
    output: `Відстань Левенштейна.`,
    constraints: ['1 ≤ |a|, |b| ≤ 2000'],
    tests: [
      { in: 'kitten\nsitting', expect: '3' },
      { in: 'flaw\nlawn', expect: '2' },
      'a\na', 'a\nb', 'abc\nyabd', 'intention\nexecution', 'abcdef\nfedcba', 'x\nxxxxxxxxxx', 'algorithm\naltruistic',
      `${g.word(500, 'ab')}\n${g.word(600, 'ab')}`, `${g.word(2000, 'acgt')}\n${g.word(2000, 'acgt')}`, `${'a'.repeat(2000)}\n${'b'.repeat(2000)}`,
    ],
    explain: ['kitten → sitten (заміна) → sittin (заміна) → sitting (вставка).'],
    solution: String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Відстань Левенштейна між рядками a і b
int levenshtein(const string& a, const string& b) {
    //{{ return 0;
    int n = a.size(), m = b.size();
    // d[i][j] — відстань між префіксами a[0..i) і b[0..j); зберігаємо лише два рядки таблиці
    vector<int> prev(m + 1), cur(m + 1);
    for (int j = 0; j <= m; j++) prev[j] = j;
    for (int i = 1; i <= n; i++) {
        cur[0] = i;
        for (int j = 1; j <= m; j++) {
            int cost = a[i - 1] == b[j - 1] ? 0 : 1;
            cur[j] = min({prev[j] + 1,          // видалення
                          cur[j - 1] + 1,       // вставка
                          prev[j - 1] + cost}); // заміна або збіг
        }
        swap(prev, cur);
    }
    return prev[m];
    //}}
}

int main() {
    string a, b;
    cin >> a >> b;
    cout << levenshtein(a, b) << endl;
    return 0;
}
`,
    idea: `Рекурентне співвідношення з лабораторної: <code>d[i][j] = min(d[i−1][j] + 1, d[i][j−1] + 1, d[i−1][j−1] + [a<sub>i</sub> ≠ b<sub>j</sub>])</code> з початковими умовами <code>d[i][0] = i</code>, <code>d[0][j] = j</code>. Кожен рядок таблиці залежить лише від попереднього, тож пам'ять можна скоротити до O(m).`,
    complexity: 'O(n · m)',
  },

  {
    id: 'lcs',
    variant: 'Варіант 1 (ДП)',
    title: 'Найдовша спільна підпослідовність',
    difficulty: 'medium',
    tags: ['динамічне програмування', 'масиви'],
    wiki: [{ page: "Longest common subsequence", match: "найдовшої спільної підпослідовності", lang: 'en' }, { page: "Підпослідовність", match: "Підпослідовність" }],
    statement: `
<p>Знайдіть довжину найдовшої спільної підпослідовності двох масивів.</p>
<p><b>Підпослідовність</b> отримується з масиву видаленням деяких (можливо, жодного) елементів без зміни порядку решти. Наприклад, <code>[2, 5]</code> — підпослідовність <code>[1, 2, 3, 5]</code>.</p>`,
    input: `У першому рядку — <code>n</code>, у другому — <code>n</code> цілих чисел першого масиву. У третьому — <code>m</code>, у четвертому — <code>m</code> чисел другого масиву.`,
    output: `Довжина найдовшої спільної підпослідовності.`,
    constraints: ['1 ≤ n, m ≤ 2000', '|елементи| ≤ 10<sup>9</sup>'],
    tests: [
      { in: '5\n1 2 3 4 5\n5\n2 4 1 3 5', expect: '3' },
      { in: '3\n1 2 3\n3\n4 5 6', expect: '0' },
      '1\n7\n1\n7', '4\n1 1 1 1\n2\n1 1', '6\n3 9 8 3 9 7\n7\n3 3 9 9 9 1 7', '5\n-1 -2 -3 -4 -5\n5\n-5 -4 -3 -2 -1',
      `${arr(300, 1, 5)}\n${arr(300, 1, 5)}`, `${arr(2000, 1, 10)}\n${arr(2000, 1, 10)}`, `${arr(2000, -1e9, 1e9)}\n${arr(1500, -1e9, 1e9)}`,
      `2000\n${Array.from({ length: 2000 }, (_, i) => i).join(' ')}\n2000\n${Array.from({ length: 2000 }, (_, i) => i).join(' ')}`,
    ],
    explain: ['Наприклад, [2, 3, 5] або [1, 3, 5].'],
    solution: String.raw`
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Довжина найдовшої спільної підпослідовності масивів a і b
int lcs(const vector<long long>& a, const vector<long long>& b) {
    //{{ return 0;
    int n = a.size(), m = b.size();
    // dp[i][j] — НСП префіксів a[0..i) і b[0..j)
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1] + 1 : max(dp[i - 1][j], dp[i][j - 1]);
    return dp[n][m];
    //}}
}

int main() {
    int n, m;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    cin >> m;
    vector<long long> b(m);
    for (auto& x : b) cin >> x;
    cout << lcs(a, b) << endl;
    return 0;
}
`,
    idea: `Розглядаємо останні елементи префіксів. Якщо вони рівні, їх вигідно взяти в спільну підпослідовність: <code>dp[i][j] = dp[i−1][j−1] + 1</code>. Інакше один з них точно не входить у відповідь: <code>dp[i][j] = max(dp[i−1][j], dp[i][j−1])</code>. Таблиця (n+1)×(m+1) заповнюється по рядках.`,
    complexity: 'O(n · m)',
  },

  {
    id: 'longest-nondecreasing',
    variant: 'Варіант 2 (ДП)',
    title: 'Найдовша неспадна підпослідовність',
    difficulty: 'medium',
    tags: ['динамічне програмування', 'двійковий пошук'],
    wiki: [{ page: "Задача про найдовшу зростаючу підпослідовність", match: "найдовшої неспадної підпослідовності" }],
    statement: `
<p>Знайдіть довжину найдовшої неспадної підпослідовності масиву, тобто такої підпослідовності <code>a<sub>i1</sub> ≤ a<sub>i2</sub> ≤ … ≤ a<sub>ik</sub></code>, де <code>i1 &lt; i2 &lt; … &lt; ik</code>.</p>`,
    input: `У першому рядку — число <code>n</code>. У другому — <code>n</code> цілих чисел.`,
    output: `Довжина найдовшої неспадної підпослідовності.`,
    constraints: ['1 ≤ n ≤ 5000', '|a<sub>i</sub>| ≤ 10<sup>9</sup>'],
    note: `Розв'язок за O(n²) укладається в ліміт. Спробуйте також написати розв'язок за O(n log n).`,
    tests: [
      { in: '8\n5 1 3 3 2 4 8 6', expect: '5' },
      { in: '4\n4 3 2 1', expect: '1' },
      '1\n42', '5\n7 7 7 7 7', '6\n1 2 3 4 5 6', '10\n-1 -5 2 -3 2 0 2 8 -9 9',
      arr(100, 1, 10), arr(1000, -100, 100), arr(5000, -1e9, 1e9), arr(5000, 1, 3),
      `5000\n${Array.from({ length: 5000 }, (_, i) => 5000 - i).join(' ')}`,
    ],
    explain: ['Наприклад, 1 3 3 4 8 або 1 3 3 4 6.'],
    solution: String.raw`
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Довжина найдовшої неспадної підпослідовності масиву a
int longestNonDecreasing(const vector<long long>& a) {
    //{{ return 0;
    // tail[k] — найменший можливий останній елемент неспадної підпослідовності довжини k + 1
    vector<long long> tail;
    for (long long x : a) {
        auto it = upper_bound(tail.begin(), tail.end(), x);  // upper_bound, бо рівні елементи дозволені
        if (it == tail.end()) tail.push_back(x);
        else *it = x;
    }
    return tail.size();
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    cout << longestNonDecreasing(a) << endl;
    return 0;
}
`,
    idea: `Простий варіант ДП: <code>dp[i] = 1 + max(dp[j])</code> по всіх <code>j &lt; i</code> з <code>a[j] ≤ a[i]</code> — це O(n²). Швидший спосіб: підтримуємо масив <code>tail</code>, де <code>tail[k]</code> — найменший кінець неспадної підпослідовності довжини <code>k + 1</code>. Масив відсортований, тож місце для нового елемента знаходимо двійковим пошуком (<code>upper_bound</code>, бо рівні елементи можна ставити поруч).`,
    complexity: 'O(n log n)',
  },

  {
    id: 'max-subarray',
    variant: 'Варіант 4 (ДП)',
    title: 'Максимальна сума відрізка',
    difficulty: 'easy',
    tags: ['динамічне програмування', 'алгоритм Кадане'],
    wiki: [{ page: "Maximum subarray problem", match: "максимальну суму", lang: 'en' }],
    statement: `
<p>Знайдіть максимальну суму непорожньої <b>неперервної</b> підпослідовності (відрізка) масиву — тобто максимум <code>a<sub>l</sub> + a<sub>l+1</sub> + … + a<sub>r</sub></code> по всіх <code>l ≤ r</code>.</p>`,
    input: `У першому рядку — число <code>n</code>. У другому — <code>n</code> цілих чисел.`,
    output: `Максимальна сума відрізка.`,
    constraints: ['1 ≤ n ≤ 10<sup>5</sup>', '|a<sub>i</sub>| ≤ 10<sup>9</sup>'],
    note: `Сума може не вміститися в <code>int</code>. Якщо всі числа від'ємні, відповіддю є найбільше з них (відрізок непорожній).`,
    tests: [
      { in: '9\n-2 1 -3 4 -1 2 1 -5 4', expect: '6' },
      { in: '3\n-5 -2 -8', expect: '-2' },
      '1\n7', '1\n-7', '5\n1 2 3 4 5', '6\n5 -10 5 -10 5 -10', '4\n0 0 0 0',
      `5\n${Array(5).fill(1e9).join(' ')}`, arr(1000, -100, 100), arr(5000, -1e9, 1e9), arr(5000, -10, 3),
    ],
    explain: ['Відрізок [4, −1, 2, 1].'],
    solution: String.raw`
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Максимальна сума непорожнього відрізка масиву a
long long maxSubarraySum(const vector<long long>& a) {
    //{{ return 0;
    long long best = a[0], cur = a[0];  // cur — найкраща сума відрізка, що закінчується в поточному елементі
    for (size_t i = 1; i < a.size(); i++) {
        cur = max(a[i], cur + a[i]);
        best = max(best, cur);
    }
    return best;
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    cout << maxSubarraySum(a) << endl;
    return 0;
}
`,
    idea: `Алгоритм Кадане. Найкращий відрізок, що закінчується в позиції <code>i</code>, або складається з одного <code>a<sub>i</sub></code>, або продовжує найкращий відрізок, що закінчується в <code>i − 1</code>. Звідси <code>cur = max(a<sub>i</sub>, cur + a<sub>i</sub>)</code>, а відповідь — максимум <code>cur</code> по всіх позиціях. Масив навіть не потрібно зберігати.`,
    complexity: 'O(n)',
  },

  {
    id: 'longest-palindromic-subsequence',
    variant: 'Варіант 3 (ДП)',
    title: 'Найдовша паліндромна підпослідовність',
    difficulty: 'medium',
    tags: ['динамічне програмування', 'рядки', 'паліндроми'],
    wiki: [{ page: "Паліндром", match: "паліндромом" }, { page: "Динамічне програмування" }],
    statement: `
<p>Знайдіть довжину найдовшої підпослідовності рядка, що є паліндромом (читається однаково зліва направо і справа наліво).</p>
<p>Наприклад, у рядку <code>character</code> найдовша паліндромна підпослідовність — <code>carac</code>.</p>`,
    input: `Один рядок із малих латинських літер.`,
    output: `Довжина найдовшої паліндромної підпослідовності.`,
    constraints: ['1 ≤ |s| ≤ 2000'],
    tests: [
      { in: 'character', expect: '5' },
      { in: 'bbbab', expect: '4' },
      'a', 'ab', 'abcba', 'abcdef', 'agbdba', 'racecarxyz', 'aaaaaaaaaa',
      g.word(100, 'abc'), g.word(1000, 'ab'), g.word(2000), g.word(2000, 'abcd'),
    ],
    solution: String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Довжина найдовшої паліндромної підпослідовності рядка s
int longestPalindromeSubseq(const string& s) {
    //{{ return 0;
    int n = s.size();
    // dp[i][j] — відповідь для підрядка s[i..j]
    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int i = n - 1; i >= 0; i--) {
        dp[i][i] = 1;
        for (int j = i + 1; j < n; j++) {
            if (s[i] == s[j])
                dp[i][j] = dp[i + 1][j - 1] + 2;
            else
                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1]);
        }
    }
    return dp[0][n - 1];
    //}}
}

int main() {
    string s;
    cin >> s;
    cout << longestPalindromeSubseq(s) << endl;
    return 0;
}
`,
    idea: `ДП по підрядках: якщо крайні символи <code>s[i]</code> і <code>s[j]</code> рівні, вони обрамлюють паліндром усередині — <code>dp[i+1][j−1] + 2</code>. Інакше один із них відкидаємо. Обхід <code>i</code> від кінця гарантує, що потрібні менші підрядки вже пораховані. (Ще один спосіб — НСП рядка і його розвороту.)`,
    complexity: 'O(n²)',
  },

  {
    id: 'n-queens',
    variant: 'Варіант 1 (пошук з поверненням)',
    title: 'Задача про ферзів',
    difficulty: 'medium',
    tags: ['пошук з поверненням', 'рекурсія'],
    wiki: [{ page: "Задача про вісім ферзів", match: "ферзів" }, { page: "Пошук з вертанням" }],
    statement: `
<p>Розставте на шаховій дошці <code>N × N</code> <code>N</code> ферзів так, щоб вони не били один одного (жодні два ферзі не стоять в одному рядку, стовпці чи на одній діагоналі).</p>
<p>Порахуйте кількість таких розстановок і виведіть лексикографічно першу з них.</p>`,
    input: `Одне натуральне число <code>N</code>.`,
    output: `У першому рядку — кількість розстановок. Якщо вона додатна, у другому рядку виведіть <code>N</code> чисел: для кожного рядка дошки (зверху вниз) — номер стовпця ферзя (від 1 до <code>N</code>) у лексикографічно найменшій розстановці.`,
    constraints: ['1 ≤ N ≤ 10'],
    tests: [
      { in: '4', expect: '2\n2 4 1 3' },
      { in: '8', expect: '92\n1 5 8 6 3 7 2 4' },
      { in: '3', expect: '0' },
      '1', '2', '5', '6', '7', '9', '10',
    ],
    solution: String.raw`
#include <iostream>
#include <vector>
using namespace std;

//[[
struct Board {
    int n;
    vector<int> col;
    vector<bool> usedCol, usedDiag1, usedDiag2;
    long long total = 0;
    vector<int> first;
};

void place(Board& b, int row) {
    if (row == b.n) {
        if (b.total == 0) b.first = b.col;
        b.total++;
        return;
    }
    for (int c = 0; c < b.n; c++) {
        // діагоналі нумеруємо через row + c та row - c + n - 1
        int d1 = row + c, d2 = row - c + b.n - 1;
        if (b.usedCol[c] || b.usedDiag1[d1] || b.usedDiag2[d2]) continue;
        b.usedCol[c] = b.usedDiag1[d1] = b.usedDiag2[d2] = true;
        b.col[row] = c + 1;
        place(b, row + 1);
        b.usedCol[c] = b.usedDiag1[d1] = b.usedDiag2[d2] = false;
    }
}

//]]
// Кількість розстановок n ферзів; у first записує лексикографічно першу
// (для кожного рядка — номер стовпця від 1 до n)
long long nQueens(int n, vector<int>& first) {
    //{{ return 0;
    Board b;
    b.n = n;
    b.col.assign(n, 0);
    b.usedCol.assign(n, false);
    b.usedDiag1.assign(2 * n, false);
    b.usedDiag2.assign(2 * n, false);
    place(b, 0);
    first = b.first;
    return b.total;
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<int> first;
    long long total = nQueens(n, first);
    cout << total << '\n';
    if (total > 0) {
        for (size_t i = 0; i < first.size(); i++) cout << (i ? " " : "") << first[i];
        cout << '\n';
    }
    return 0;
}
`,
    idea: `У кожному рядку рівно один ферзь, тож ставимо їх рядок за рядком. Для швидкої перевірки зберігаємо прапорці зайнятих стовпців і діагоналей: на одній «/»-діагоналі стала сума <code>row + col</code>, на «\\»-діагоналі — різниця <code>row − col</code>. Щойно ферзь б'ється, гілку відкидаємо. Перебір стовпців за зростанням дає першим лексикографічно найменший розв'язок.`,
    complexity: 'O(N!) у найгіршому випадку',
  },

  {
    id: 'subset-sum',
    variant: 'Варіант 3 (пошук з поверненням)',
    title: 'Підмножина із заданою сумою',
    difficulty: 'medium',
    tags: ['пошук з поверненням', 'перебір підмножин'],
    wiki: [{ page: "Задача про суму підмножини", match: "підмножину" }, { page: "Пошук з вертанням" }],
    statement: `
<p>У множині елементів, що задається масивом натуральних чисел, знайдіть підмножину, сума елементів якої дорівнює <code>K</code>.</p>
<p>Якщо таких підмножин кілька, виведіть ту, у якої послідовність номерів елементів (у порядку зростання) лексикографічно найменша.</p>`,
    input: `У першому рядку — числа <code>n</code> і <code>K</code>. У другому — <code>n</code> натуральних чисел.`,
    output: `Номери елементів підмножини (нумерація з 1) у порядку зростання через пробіл, або <code>NO</code>, якщо такої підмножини немає.`,
    constraints: ['1 ≤ n ≤ 25', '1 ≤ K ≤ 10<sup>9</sup>', '1 ≤ a<sub>i</sub> ≤ 10<sup>8</sup>'],
    note: `Послідовність <code>1 2 5</code> лексикографічно менша за <code>1 3</code>, а <code>1 2</code> менша за <code>1 2 5</code>.`,
    tests: [
      { in: '5 9\n3 34 4 12 5', expect: '3 5' },
      { in: '3 100\n1 2 3', expect: 'NO' },
      '1 5\n5', '1 5\n6', '4 6\n1 2 3 6', '6 10\n5 5 5 5 5 5', '5 15\n1 2 3 4 5',
      `20 ${g.int(1000, 5000)}\n${g.ints(20, 1, 1000).join(' ')}`,
      `25 99999999\n${g.ints(25, 2, 50).map((x) => x * 2).join(' ')}`,
      `25 1000\n${g.ints(25, 30, 200).join(' ')}`,
      `25 ${25 * 1e8}\n${Array(25).fill(1e8).join(' ')}`,
      `25 333\n${Array(25).fill(2).join(' ')}`,
    ],
    explain: ['a₃ + a₅ = 4 + 5 = 9. Інших підмножин із сумою 9 немає.'],
    solution: String.raw`
#include <iostream>
#include <vector>
using namespace std;

//[[
// пробуємо спершу ВЗЯТИ елемент i — так перша знайдена відповідь лексикографічно найменша
bool search(const vector<long long>& a, long long K, size_t i, long long sum, vector<int>& chosen) {
    if (sum == K) return true;
    if (i == a.size() || sum > K) return false;  // числа додатні: перевищивши K, вже не повернемось
    chosen.push_back(i + 1);
    if (search(a, K, i + 1, sum + a[i], chosen)) return true;
    chosen.pop_back();
    return search(a, K, i + 1, sum, chosen);
}

//]]
// Номери (з 1) елементів лексикографічно найменшої підмножини із сумою K; порожній вектор, якщо її немає
vector<int> findSubset(const vector<long long>& a, long long K) {
    //{{ return {};
    vector<int> chosen;
    if (!search(a, K, 0, 0, chosen)) return {};
    return chosen;
    //}}
}

int main() {
    int n;
    long long K;
    cin >> n >> K;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    vector<int> res = findSubset(a, K);
    if (res.empty()) cout << "NO" << endl;
    for (size_t i = 0; i < res.size(); i++) cout << res[i] << (i + 1 < res.size() ? ' ' : '\n');
    return 0;
}
`,
    idea: `Перебираємо елементи по черзі, для кожного вирішуючи «взяти чи ні». Гілку відсікаємо, щойно сума перевищила <code>K</code> (усі числа додатні). Оскільки варіант «взяти» пробується першим, а пошук зупиняється одразу при досягненні суми <code>K</code>, перша знайдена підмножина має лексикографічно найменшу послідовність номерів.`,
    complexity: 'O(2ⁿ) у найгіршому випадку',
  },

  {
    id: 'sudoku',
    variant: 'Варіант 8 (пошук з поверненням)',
    title: 'Розв’язання судоку',
    difficulty: 'hard',
    tags: ['пошук з поверненням', 'двовимірні масиви'],
    wiki: [{ page: "Судоку", match: "судоку" }, { page: "Пошук з вертанням", match: "пошуку з поверненням" }],
    statement: `
<p>Розв'яжіть судоку за допомогою пошуку з поверненням.</p>
<p>Поле 9 × 9 розбите на дев'ять квадратів 3 × 3. Потрібно заповнити порожні клітинки цифрами від 1 до 9 так, щоб у кожному рядку, кожному стовпці та кожному квадраті 3 × 3 кожна цифра зустрічалася рівно один раз.</p>`,
    input: `9 рядків по 9 цифр без пробілів; <code>0</code> позначає порожню клітинку.`,
    output: `Розв'язане поле в тому самому форматі.`,
    constraints: ['гарантується, що розв’язок існує і єдиний'],
    note: `Найпростіший перебір по клітинках зліва направо працює, але на складних задачах повільно. Значно швидше на кожному кроці заповнювати клітинку з найменшою кількістю можливих цифр.`,
    tests: [
      sudokuText(fromString('530070000600195000098000060800060003400803001700020006060000280000419005000080079')),
      sudokuText(makeSudoku(30)),
      sudokuText(fromString('800000000003600000070090200050007000000045700000100030001000068008500010090000400')),
      sudokuText(makeSudoku(36)),
      sudokuText(makeSudoku(26)),
      sudokuText(makeSudoku(24)),
      sudokuText(makeSudoku(22)),
      sudokuText(fromString('000000010400000000020000000000050407008000300001090000300400200050100000000806000')),
    ],
    verify: (input, out) => {
      const cells = input.replace(/\s/g, '').split('').map(Number);
      const sol = out.replace(/\s/g, '').split('').map(Number);
      if (sol.length !== 81) return 'неправильний формат';
      if (sudokuCount(cells, 2) !== 1) return 'задача має не єдиний розв’язок';
      if (cells.some((v, i) => v && v !== sol[i])) return 'розв’язок не збігається з умовою';
      return sudokuCount(sol, 2) === 1 ? null : 'розв’язок некоректний';
    },
    solution: String.raw`
#include <iostream>
#include <string>
#include <vector>
using namespace std;

//[[
int rowMask[9], colMask[9], boxMask[9];  // біт d встановлено, якщо цифра d вже використана

int box(int r, int c) { return r / 3 * 3 + c / 3; }

void setCell(vector<vector<int>>& g, int r, int c, int d, bool on) {
    int bit = 1 << d;
    if (on) { rowMask[r] |= bit; colMask[c] |= bit; boxMask[box(r, c)] |= bit; g[r][c] = d; }
    else { rowMask[r] &= ~bit; colMask[c] &= ~bit; boxMask[box(r, c)] &= ~bit; g[r][c] = 0; }
}

bool solve(vector<vector<int>>& g) {
    // шукаємо порожню клітинку з найменшою кількістю варіантів
    int bestR = -1, bestC = -1, bestCount = 10;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++) {
            if (g[r][c]) continue;
            int used = rowMask[r] | colMask[c] | boxMask[box(r, c)];
            int cnt = 0;
            for (int d = 1; d <= 9; d++) if (!(used & (1 << d))) cnt++;
            if (cnt < bestCount) { bestCount = cnt; bestR = r; bestC = c; }
        }
    if (bestR == -1) return true;  // порожніх клітинок немає
    int used = rowMask[bestR] | colMask[bestC] | boxMask[box(bestR, bestC)];
    for (int d = 1; d <= 9; d++) {
        if (used & (1 << d)) continue;
        setCell(g, bestR, bestC, d, true);
        if (solve(g)) return true;
        setCell(g, bestR, bestC, d, false);
    }
    return false;
}

//]]
// Заповнює порожні клітинки (нулі) поля 9 × 9
void solveSudoku(vector<vector<int>>& grid) {
    //{{
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++)
            if (grid[r][c]) setCell(grid, r, c, grid[r][c], true);
    solve(grid);
    //}}
}

int main() {
    vector<vector<int>> grid(9, vector<int>(9));
    for (int r = 0; r < 9; r++) {
        string line;
        cin >> line;
        for (int c = 0; c < 9; c++) grid[r][c] = line[c] - '0';
    }
    solveSudoku(grid);
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) cout << grid[r][c];
        cout << '\n';
    }
    return 0;
}
`,
    idea: `Стан пошуку — частково заповнене поле. Для кожного рядка, стовпця і квадрата зберігаємо бітову маску використаних цифр, тож перевірка допустимості цифри — одна операція. На кожному кроці вибираємо порожню клітинку з найменшою кількістю варіантів (евристика MRV): якщо варіант один, ми фактично не розгалужуємося, а якщо нуль — одразу повертаємося.`,
    complexity: 'експоненційна в найгіршому випадку',
  },
];
