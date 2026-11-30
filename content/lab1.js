const { Gen } = require('../tools/gen');
const g = new Gen(101);

module.exports = [
  {
    id: 'prime-check',
    variant: 'Вибраний алгоритм 1',
    title: 'Перевірка числа на простоту',
    difficulty: 'easy',
    tags: ['теорія чисел', 'цикли'],
    wiki: [{ page: "Просте число", match: "простим" }],
    statement: `
<p>Задано натуральне число <code>N</code>. Визначте, чи є воно простим.</p>
<p>Число називається <b>простим</b>, якщо воно більше за 1 і ділиться лише на 1 та на саме себе.</p>`,
    input: `Одне натуральне число <code>N</code>.`,
    output: `<code>YES</code>, якщо число просте, інакше <code>NO</code>.`,
    constraints: ['1 ≤ N ≤ 10<sup>12</sup>'],
    note: `Перебирати дільники до <code>N</code> занадто довго — достатньо дійти до <code>√N</code>. Не забудьте про тип <code>long long</code>.`,
    tests: [
      { in: '17', expect: 'YES' },
      { in: '15', expect: 'NO' },
      { in: '1', expect: 'NO' },
      { in: '2', expect: 'YES' },
      '3', '4', '97', '1000000007', '999999999989', '1000000000000', '999966000289', '600851475143', '25', '49',
    ],
    explain: ['17 ділиться лише на 1 і 17.', '15 = 3 · 5.'],
    solution: String.raw`
#include <iostream>
using namespace std;

// Повертає true, якщо n — просте число
bool isPrime(long long n) {
    //{{ return false;
    if (n < 2) return false;
    if (n < 4) return true;
    if (n % 2 == 0 || n % 3 == 0) return false;
    // усі прості > 3 мають вигляд 6k ± 1
    for (long long i = 5; i * i <= n; i += 6)
        if (n % i == 0 || n % (i + 2) == 0) return false;
    return true;
    //}}
}

int main() {
    long long n;
    cin >> n;
    cout << (isPrime(n) ? "YES" : "NO") << endl;
    return 0;
}
`,
    idea: `Якщо <code>N = a·b</code> і <code>a ≤ b</code>, то <code>a ≤ √N</code>. Тому достатньо перевірити дільники до кореня. Умову пишемо як <code>i * i &lt;= n</code>, щоб не працювати з дійсними числами. Додаткове прискорення — перевіряти лише числа вигляду <code>6k ± 1</code>.`,
    complexity: 'O(√N)',
  },

  {
    id: 'gcd-lcm',
    variant: 'Вибрані алгоритми 2–3',
    title: 'НСД і НСК двох чисел',
    difficulty: 'easy',
    tags: ['теорія чисел', 'алгоритм Евкліда'],
    wiki: [{ page: "Найбільший спільний дільник", match: "найбільший спільний дільник" }, { page: "Найменше спільне кратне", match: "найменше спільне кратне" }, { page: "Алгоритм Евкліда" }],
    statement: `
<p>Задано два натуральних числа <code>a</code> та <code>b</code>. Знайдіть їх найбільший спільний дільник (НСД) і найменше спільне кратне (НСК).</p>`,
    input: `Два натуральних числа <code>a</code> і <code>b</code> через пробіл.`,
    output: `Два числа через пробіл: НСД(a, b) та НСК(a, b).`,
    constraints: ['1 ≤ a, b ≤ 10<sup>9</sup>'],
    note: `НСК може не вміститися в <code>int</code>. Обчислюйте його як <code>a / НСД · b</code>, щоб уникнути переповнення проміжного добутку.`,
    tests: [
      { in: '12 18', expect: '6 36' },
      { in: '7 13', expect: '1 91' },
      '1 1', '17 17', '1 1000000000', '1000000000 999999999', '48 180', '735134400 349188840', '1000000000 1000000000',
      ...Array.from({ length: 4 }, () => `${g.int(1, 1e9)} ${g.int(1, 1e9)}`),
    ],
    solution: String.raw`
#include <iostream>
using namespace std;

// Найбільший спільний дільник a і b
long long gcd(long long a, long long b) {
    //{{ return 0;
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
    //}}
}

// Найменше спільне кратне a і b
long long lcm(long long a, long long b) {
    //{{ return 0;
    return a / gcd(a, b) * b;  // ділимо до множення, щоб не було переповнення
    //}}
}

int main() {
    long long a, b;
    cin >> a >> b;
    cout << gcd(a, b) << " " << lcm(a, b) << endl;
    return 0;
}
`,
    idea: `Алгоритм Евкліда: <code>НСД(a, b) = НСД(b, a mod b)</code>, а <code>НСД(a, 0) = a</code>. Далі використовуємо тотожність <code>НСД · НСК = a · b</code>.`,
    complexity: 'O(log min(a, b))',
  },

  {
    id: 'factorial-zeros',
    variant: 'Варіант 1',
    title: 'Нулі в кінці факторіала',
    difficulty: 'easy',
    tags: ['теорія чисел'],
    wiki: [{ page: "Факторіал" }, { page: "Legendre's formula", lang: 'en' }],
    statement: `
<p>Вводиться число <code>N</code>. Знайдіть, на скільки нулів закінчується число <code>N! = 1 · 2 · … · N</code>.</p>
<p>Обчислити сам факторіал не вийде навіть для невеликих <code>N</code> — він дуже швидко виходить за межі будь-якого вбудованого типу.</p>`,
    input: `Одне ціле число <code>N</code>.`,
    output: `Кількість нулів у кінці десяткового запису <code>N!</code>.`,
    constraints: ['0 ≤ N ≤ 10<sup>18</sup>'],
    tests: [
      { in: '10', expect: '2' },
      { in: '25', expect: '6' },
      { in: '0', expect: '0' },
      '4', '5', '24', '100', '125', '624', '625', '1000', '123456789', '1000000000000000000',
    ],
    explain: ['10! = 3628800.', '25! ділиться на 5 шість разів: по одному від 5, 10, 15, 20 і два від 25.'],
    solution: String.raw`
#include <iostream>
using namespace std;

// Кількість нулів у кінці числа n!
long long trailingZeros(long long n) {
    //{{ return 0;
    // кожен нуль — це пара множників 2·5; п'ятірок завжди менше, ніж двійок
    long long zeros = 0;
    while (n > 0) {
        n /= 5;
        zeros += n;
    }
    return zeros;
    //}}
}

int main() {
    long long n;
    cin >> n;
    cout << trailingZeros(n) << endl;
    return 0;
}
`,
    idea: `Нуль у кінці дає множник 10 = 2·5. Двійок серед множників N! більше, ніж п'ятірок, тож відповідь — степінь п'ятірки в N! (формула Лежандра): <code>⌊N/5⌋ + ⌊N/25⌋ + ⌊N/125⌋ + …</code>. Ділення <code>n /= 5</code> у циклі обчислює саме цю суму й не переповнюється.`,
    complexity: 'O(log N)',
  },

  {
    id: 'to-base',
    variant: 'Варіант 3',
    title: 'Переведення в систему з основою m',
    difficulty: 'easy',
    tags: ['системи числення', 'рядки'],
    wiki: [{ page: "Позиційна система числення", match: "системи числення" }],
    statement: `
<p>Реалізуйте переведення числа з десяткової системи числення в систему з основою <code>m</code> (<code>m ≤ 16</code>).</p>
<p>Для цифр, більших за 9, використовуйте великі латинські літери: <code>A</code>=10, <code>B</code>=11, …, <code>F</code>=15.</p>`,
    input: `Два цілих числа: <code>N</code> — число в десятковій системі, <code>m</code> — основа нової системи.`,
    output: `Запис числа <code>N</code> у системі з основою <code>m</code> без провідних нулів.`,
    constraints: ['0 ≤ N ≤ 10<sup>18</sup>', '2 ≤ m ≤ 16'],
    tests: [
      { in: '10 2', expect: '1010' },
      { in: '255 16', expect: 'FF' },
      { in: '0 7', expect: '0' },
      '255 8', '1 2', '35 3', '15 16', '4095 16', '123456789 7', '1000000000000000000 16', '1000000000000000000 2', '999 10', '48879 16',
    ],
    solution: String.raw`
#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

// Запис числа n у системі числення з основою m (цифри 0-9, A-F)
string toBase(long long n, int m) {
    //{{ return "";
    const string digits = "0123456789ABCDEF";
    if (n == 0) return "0";
    string res;
    while (n > 0) {
        res += digits[n % m];  // остачі дають цифри справа наліво
        n /= m;
    }
    reverse(res.begin(), res.end());
    return res;
    //}}
}

int main() {
    long long n;
    int m;
    cin >> n >> m;
    cout << toBase(n, m) << endl;
    return 0;
}
`,
    idea: `Остача від ділення на <code>m</code> — остання цифра числа в системі з основою <code>m</code>. Ділимо число на <code>m</code>, поки воно не стане нулем, збираємо остачі і в кінці розвертаємо рядок. Окремо обробляємо <code>N = 0</code>.`,
    complexity: 'O(log_m N)',
  },

  {
    id: 'armstrong-numbers',
    variant: 'Варіант 7',
    title: 'Числа Армстронга',
    difficulty: 'medium',
    tags: ['перебір', 'цифри числа'],
    wiki: [{ page: "Narcissistic number", match: "Число Армстронга", lang: 'en' }],
    statement: `
<p><b>Число Армстронга</b> — це натуральне число, яке дорівнює сумі своїх цифр, піднесених до степеня, що дорівнює кількості цифр цього числа.</p>
<p>Наприклад, <code>153 = 1³ + 5³ + 3³</code>, <code>9474 = 9⁴ + 4⁴ + 7⁴ + 4⁴</code>.</p>
<p>Знайдіть усі числа Армстронга, менші за <code>N</code>.</p>`,
    input: `Одне натуральне число <code>N</code>.`,
    output: `Усі числа Армстронга, менші за <code>N</code>, у порядку зростання через пробіл.`,
    constraints: ['2 ≤ N ≤ 10<sup>7</sup>'],
    note: `Усі однозначні числа є числами Армстронга. Щоб уміститися в ліміт часу, заздалегідь обчисліть степені цифр, а не викликайте <code>pow</code> у циклі.`,
    tests: [
      { in: '1000', expect: '1 2 3 4 5 6 7 8 9 153 370 371 407' },
      { in: '10', expect: '1 2 3 4 5 6 7 8 9' },
      '2', '153', '154', '407', '408', '10000', '100000', '1000000',
      { in: '10000000', expect: '1 2 3 4 5 6 7 8 9 153 370 371 407 1634 8208 9474 54748 92727 93084 548834 1741725 4210818 9800817 9926315' },
    ],
    solution: String.raw`
#include <iostream>
#include <vector>
using namespace std;

// Усі числа Армстронга, менші за n, у порядку зростання
vector<int> armstrongNumbers(int n) {
    //{{ return {};
    long long pw[10][9];  // pw[d][k] = d^k
    for (int d = 0; d < 10; d++) {
        pw[d][0] = 1;
        for (int k = 1; k < 9; k++) pw[d][k] = pw[d][k - 1] * d;
    }
    vector<int> res;
    int len = 1, nextPow10 = 10;
    for (int x = 1; x < n; x++) {
        if (x == nextPow10) { len++; nextPow10 *= 10; }
        long long sum = 0;
        for (int t = x; t > 0; t /= 10) sum += pw[t % 10][len];
        if (sum == x) res.push_back(x);
    }
    return res;
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<int> res = armstrongNumbers(n);
    for (size_t i = 0; i < res.size(); i++) cout << (i ? " " : "") << res[i];
    cout << endl;
    return 0;
}
`,
    idea: `Перебираємо всі числа від 1 до N−1. Кількість цифр підтримуємо лічильником (вона збільшується, коли x досягає чергового степеня десяти), а степені цифр беремо з попередньо обчисленої таблиці. Так кожна перевірка займає O(кількість цифр) операцій без дійсної арифметики.`,
    complexity: 'O(N · log N)',
  },

  {
    id: 'hailstone',
    variant: 'Варіант 14',
    title: 'Послідовність Хейеса',
    difficulty: 'easy',
    tags: ['цикли', 'моделювання'],
    wiki: [{ page: "Гіпотеза Коллатца", match: "послідовністю Хейеса" }],
    statement: `
<p>Розглянемо натуральне число <code>N</code>. Якщо воно парне, поділимо його на 2, інакше — помножимо на 3 і додамо 1. Повторюватимемо такі дії (кроки), поки не отримаємо 1.</p>
<p>Отримана послідовність називається <b>послідовністю Хейеса</b>, а найбільше з чисел цієї послідовності — її <b>вершиною</b>.</p>
<p>Для заданого <code>N</code> виведіть послідовність, кількість кроків у ній та її вершину.</p>`,
    input: `Одне натуральне число <code>N</code>.`,
    output: `У першому рядку — члени послідовності, починаючи з <code>N</code> і закінчуючи 1, через пробіл. У другому — кількість кроків. У третьому — вершина послідовності.`,
    constraints: ['1 ≤ N ≤ 10<sup>6</sup>'],
    note: `Члени послідовності можуть бути значно більшими за <code>N</code> і не вміщатися в <code>int</code>.`,
    tests: [
      { in: '6', expect: '6 3 10 5 16 8 4 2 1\n8\n16' },
      { in: '1', expect: '1\n0\n1' },
      '7', '27', '97', '871', '77031', '837799', '2', '1000000',
    ],
    explain: ['6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1: вісім кроків, найбільший член — 16.'],
    solution: String.raw`
#include <iostream>
#include <vector>
using namespace std;

// Послідовність Хейеса від n до 1 включно
vector<long long> hailstone(long long n) {
    //{{ return {};
    vector<long long> seq = {n};
    while (n != 1) {
        n = (n % 2 == 0) ? n / 2 : 3 * n + 1;
        seq.push_back(n);
    }
    return seq;
    //}}
}

int main() {
    long long n;
    cin >> n;
    vector<long long> seq = hailstone(n);
    long long top = 0;
    for (size_t i = 0; i < seq.size(); i++) {
        cout << (i ? " " : "") << seq[i];
        if (seq[i] > top) top = seq[i];
    }
    cout << '\n' << (long long)seq.size() - 1 << '\n' << top << endl;
    return 0;
}
`,
    idea: `Пряме моделювання процесу. Єдина пастка — переповнення: для <code>N &lt; 10⁶</code> члени послідовності сягають ~5.7·10¹⁰, тому потрібен <code>long long</code>.`,
    complexity: 'O(кількості кроків)',
  },

  {
    id: 'fraction-period',
    variant: 'Варіанти 9, 15',
    title: 'Період дробу a / b',
    difficulty: 'medium',
    tags: ['ділення в стовпчик', 'масиви'],
    wiki: [{ page: "Repeating decimal", match: "період", lang: 'en' }],
    statement: `
<p>Дано два числа <code>a</code> та <code>b</code>. Виведіть десятковий запис дробу <code>a / b</code>, виділивши період у круглих дужках.</p>
<ul>
<li>Якщо дріб скінченний, виведіть його без дужок: <code>1/4 = 0.25</code>.</li>
<li>Якщо дріб цілий, виведіть лише цілу частину: <code>6/3 = 2</code>.</li>
<li>Інакше виведіть передперіод і період у дужках: <code>1/6 = 0.1(6)</code>, <code>22/7 = 3.(142857)</code>.</li>
</ul>`,
    input: `Два цілих числа <code>a</code> і <code>b</code>.`,
    output: `Десятковий запис дробу <code>a/b</code> у описаному форматі.`,
    constraints: ['0 ≤ a ≤ 10<sup>9</sup>', '1 ≤ b ≤ 10<sup>4</sup>'],
    tests: [
      { in: '1 6', expect: '0.1(6)' },
      { in: '22 7', expect: '3.(142857)' },
      { in: '1 4', expect: '0.25' },
      '1 3', '6 3', '0 5', '1 7', '5 12', '123 990', '7 1', '3 8', '1 81', '1 9973', '1000000000 9999', '355 113',
    ],
    solution: String.raw`
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Десятковий запис дробу a / b з періодом у дужках, наприклад "0.1(6)"
string fractionToDecimal(long long a, long long b) {
    //{{ return "";
    string res = to_string(a / b);
    long long r = a % b;
    if (r == 0) return res;
    // pos[r] — позиція цифри, на якій уперше з'явилась остача r
    vector<int> pos(b, -1);
    string digits;
    while (r != 0 && pos[r] == -1) {
        pos[r] = digits.size();
        r *= 10;
        digits += char('0' + r / b);
        r %= b;
    }
    res += '.';
    if (r == 0) return res + digits;
    return res + digits.substr(0, pos[r]) + "(" + digits.substr(pos[r]) + ")";
    //}}
}

int main() {
    long long a, b;
    cin >> a >> b;
    cout << fractionToDecimal(a, b) << endl;
    return 0;
}
`,
    idea: `Ділимо в стовпчик. Наступна цифра повністю визначається поточною остачею, тому щойно остача повториться — почався період. Запам'ятовуємо для кожної остачі позицію, де вона з'явилась уперше: усе до неї — передперіод, усе після — період. Різних остач менше за <code>b</code>, тому цикл скінченний.`,
    complexity: 'O(b)',
  },

  {
    id: 'carmichael',
    variant: 'Варіанти 16–17 ●',
    title: 'Числа Кармайкла',
    difficulty: 'hard',
    tags: ['теорія чисел', 'факторизація'],
    wiki: [{ page: "Число Кармайкла", match: "Число Кармайкла" }, { page: "Carmichael number", match: "Критерій Корсельта", lang: 'en' }],
    statement: `
<p><b>Число Кармайкла</b> — це додатне складене число <code>n</code>, що задовольняє умову <code>b<sup>n−1</sup> ≡ 1 (mod n)</code> для всіх цілих <code>b</code>, взаємно простих з <code>n</code>. Приклади: 561, 1105, 1729, 2465, 2821.</p>
<p><b>Критерій Корсельта:</b> складене число <code>n</code> є числом Кармайкла тоді й тільки тоді, коли <code>n</code> не ділиться на квадрат жодного простого числа і для всіх простих дільників <code>p</code> числа <code>n</code> число <code>n − 1</code> ділиться націло на <code>p − 1</code>.</p>
<p>Перевірте, чи є введене число числом Кармайкла.</p>`,
    input: `Одне натуральне число <code>n</code>.`,
    output: `<code>YES</code>, якщо <code>n</code> — число Кармайкла, інакше <code>NO</code>.`,
    constraints: ['2 ≤ n ≤ 10<sup>12</sup>'],
    tests: [
      { in: '561', expect: 'YES' },
      { in: '560', expect: 'NO' },
      { in: '7', expect: 'NO' },
      '1105', '1729', '2465', '2821', '6601', '8911', '41041', '825265', '512461', '321197185', '9', '15', '45',
      '1024651', '999999999989', '1000000000000', '232250619601',
    ],
    explain: ['561 = 3 · 11 · 17, і 560 ділиться на 2, 10 та 16.', '560 ділиться на 2², отже не вільне від квадратів.'],
    solution: String.raw`
#include <iostream>
#include <vector>
using namespace std;

// Повертає true, якщо n — число Кармайкла
bool isCarmichael(long long n) {
    //{{ return false;
    long long m = n;
    vector<long long> primes;
    bool squareFree = true;
    for (long long p = 2; p * p <= m; p++) {
        if (m % p == 0) {
            int e = 0;
            while (m % p == 0) { m /= p; e++; }
            if (e > 1) squareFree = false;
            primes.push_back(p);
        }
    }
    if (m > 1) primes.push_back(m);
    // складене і вільне від квадратів => щонайменше два різні прості дільники
    if (!squareFree || primes.size() < 2) return false;
    for (long long p : primes)
        if ((n - 1) % (p - 1) != 0) return false;
    return true;
    //}}
}

int main() {
    long long n;
    cin >> n;
    cout << (isCarmichael(n) ? "YES" : "NO") << endl;
    return 0;
}
`,
    idea: `Перевірка за означенням вимагала б перебору всіх <code>b</code>, тому використовуємо критерій Корсельта. Розкладаємо <code>n</code> на прості множники пробним діленням до <code>√n</code>, по ходу перевіряючи, що кожен множник входить у першому степені. Після цього для кожного простого <code>p</code> перевіряємо <code>(n − 1) mod (p − 1) = 0</code>.`,
    complexity: 'O(√n)',
  },

  {
    id: 'long-multiply',
    variant: 'Варіант 21 ●',
    title: 'Довге множення',
    difficulty: 'hard',
    tags: ['довга арифметика', 'рядки'],
    wiki: [{ page: "Довга арифметика", match: "«довге» множення" }, { page: "Multiplication algorithm", lang: 'en' }],
    statement: `
<p>Реалізуйте «довге» множення на множині натуральних чисел: перемножте два числа, кожне з яких може містити до 1000 цифр.</p>
<p>Вбудовані цілі типи тут не допоможуть — зберігайте числа як рядки або масиви цифр.</p>`,
    input: `Два невід'ємних цілих числа <code>a</code> та <code>b</code> без провідних нулів, кожне в окремому рядку.`,
    output: `Добуток <code>a · b</code> без провідних нулів.`,
    constraints: ['0 ≤ a, b < 10<sup>1000</sup>'],
    tests: [
      { in: '12\n34', expect: '408' },
      { in: '99999\n99999', expect: '9999800001' },
      '0\n123456789', '1\n1', '123456789\n987654321', '18446744073709551616\n18446744073709551616',
      ...[[20, 20], [50, 3], [1, 300], [500, 500], [1000, 1000], [999, 1000]].map(([x, y]) => `${g.bigDigits(x)}\n${g.bigDigits(y)}`),
    ],
    verify: (input, out) => {
      const [a, b] = input.trim().split(/\s+/);
      const want = (BigInt(a) * BigInt(b)).toString();
      return out.trim() === want ? null : 'BigInt дає інший результат';
    },
    solution: String.raw`
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Добуток двох невід'ємних чисел, записаних рядками
string multiply(const string& a, const string& b) {
    //{{ return "";
    int n = a.size(), m = b.size();
    vector<int> r(n + m, 0);
    // цифра a[i]·b[j] потрапляє в розряд i + j + 1 (рахуючи зліва)
    for (int i = n - 1; i >= 0; i--)
        for (int j = m - 1; j >= 0; j--)
            r[i + j + 1] += (a[i] - '0') * (b[j] - '0');
    for (int k = n + m - 1; k > 0; k--) {
        r[k - 1] += r[k] / 10;
        r[k] %= 10;
    }
    string res;
    for (int d : r)
        if (!(res.empty() && d == 0)) res += char('0' + d);
    return res.empty() ? "0" : res;
    //}}
}

int main() {
    string a, b;
    cin >> a >> b;
    cout << multiply(a, b) << endl;
    return 0;
}
`,
    idea: `Множення «в стовпчик»: добуток цифр <code>a[i]</code> і <code>b[j]</code> додаємо в розряд <code>i + j + 1</code> масиву результату довжини <code>n + m</code>. Переноси можна робити одним проходом у кінці — сума в одній клітинці не перевищує 81·1000 і вміщається в <code>int</code>. Наприкінці відкидаємо провідні нулі.`,
    complexity: 'O(n · m)',
  },
];
