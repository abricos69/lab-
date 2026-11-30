const { Gen } = require('../tools/gen');
const g = new Gen(303);

const polyInput = `У першому рядку — степінь многочлена <code>n</code>. У другому — <code>n + 1</code> дійсних коефіцієнтів <code>c<sub>n</sub> c<sub>n−1</sub> … c<sub>0</sub></code>, починаючи зі старшого: <code>f(x) = c<sub>n</sub>x<sup>n</sup> + … + c<sub>1</sub>x + c<sub>0</sub></code>.`;

module.exports = [
  {
    id: 'nth-root',
    variant: 'Варіант 1',
    title: 'Корінь n-го степеня',
    difficulty: 'easy',
    tags: ['ітераційні методи', 'метод Ньютона'],
    wiki: [{ page: "Метод Ньютона", match: "ітераційною формулою" }],
    statement: `
<p>Реалізуйте чисельне обчислення кореня <code>n</code>-го степеня з числа <code>a</code> за ітераційною формулою:</p>
<p class="formula">x<sub>k+1</sub> = (1/n) · ((n − 1) · x<sub>k</sub> + a / x<sub>k</sub><sup>n−1</sup>)</p>
<p>Ітерації продовжуйте, доки сусідні наближення не стануть достатньо близькими.</p>`,
    input: `Дійсне число <code>a</code> і ціле число <code>n</code>.`,
    output: `Значення <code>ⁿ√a</code> з шістьма знаками після коми.`,
    constraints: ['0 < a ≤ 10<sup>9</sup>', '2 ≤ n ≤ 10'],
    note: `Функція <code>pow(a, 1.0/n)</code> дасть правильну відповідь, але мета задачі — реалізувати ітераційний метод самостійно. Почніть із <code>x<sub>0</sub> = max(a, 1)</code> — тоді послідовність монотонно спадає до кореня.`,
    checker: 'float',
    eps: 1e-6,
    tests: [
      { in: '27 3', expect: '3.000000' },
      { in: '2 2', expect: '1.414214' },
      '1000000000 10', '0.0001 2', '1 7', '5 5', '123456.789 3', '0.5 3', '999999999 9', '1024 10', '0.000001 6', '77 2',
    ],
    solution: String.raw`
#include <cmath>
#include <cstdio>
#include <iostream>
using namespace std;

//[[
double power(double x, int k) {
    double r = 1;
    for (int i = 0; i < k; i++) r *= x;
    return r;
}

//]]
// Корінь n-го степеня з a, обчислений ітераційно
double nthRoot(double a, int n) {
    //{{ return 0;
    double x = a > 1 ? a : 1.0;
    for (int it = 0; it < 100000; it++) {
        double next = ((n - 1) * x + a / power(x, n - 1)) / n;
        if (fabs(next - x) < 1e-13 * x) return next;
        x = next;
    }
    return x;
    //}}
}

int main() {
    double a;
    int n;
    cin >> a >> n;
    printf("%.6f\n", nthRoot(a, n));
    return 0;
}
`,
    idea: `Формула — це метод Ньютона для рівняння <code>xⁿ − a = 0</code>. Функція опукла при <code>x &gt; 0</code>, тому зі стартом праворуч від кореня (<code>x₀ = max(a, 1)</code>) наближення монотонно спадають. Зупиняємося, коли відносна зміна стає меншою за <code>10⁻¹³</code>; здебільшого вистачає кількох десятків ітерацій.`,
    complexity: 'O(n · k), k — кількість ітерацій',
  },

  {
    id: 'definite-integral',
    variant: 'Варіант 2',
    title: 'Визначений інтеграл',
    difficulty: 'medium',
    tags: ['чисельне інтегрування', 'метод Сімпсона'],
    wiki: [{ page: "Метод Сімпсона", match: "Сімпсона" }, { page: "Чисельне інтегрування" }],
    statement: `
<p>Обчисліть визначений інтеграл <code>∫<sub>a</sub><sup>b</sup> f(x) dx</code> однієї з функцій, первісна якої не виражається через елементарні функції:</p>
<ol>
<li><code>f(x) = e<sup>−x²</sup></code></li>
<li><code>f(x) = sin(x) / x</code>, причому <code>f(0) = 1</code></li>
<li><code>f(x) = √(1 + x⁴)</code></li>
</ol>
<p>Використайте метод прямокутників, трапецій або Сімпсона з достатньо дрібним кроком.</p>`,
    input: `Ціле число <code>k</code> — номер функції, і два дійсних числа <code>a</code>, <code>b</code> — межі інтегрування.`,
    output: `Значення інтеграла з шістьма знаками після коми. Якщо <code>a &gt; b</code>, інтеграл від'ємний (як і в математиці).`,
    constraints: ['k ∈ {1, 2, 3}', '|a|, |b| ≤ 10'],
    checker: 'float',
    eps: 1e-5,
    tests: [
      { in: '1 0 1', expect: '0.746824' },
      { in: '2 0 3.14159265358979' },
      '3 -1 2', '1 -3 3', '2 -10 10', '3 0 0', '1 2 1', '2 0 1', '3 -2 -1', '1 -10 10', '2 5 10', '3 -10 10', '2 -0.5 0.5',
    ],
    solution: String.raw`
#include <cmath>
#include <cstdio>
#include <iostream>
using namespace std;

// Функція номер k з умови (вже реалізована)
double f(int k, double x) {
    if (k == 1) return exp(-x * x);
    if (k == 2) return x == 0 ? 1.0 : sin(x) / x;
    return sqrt(1 + x * x * x * x);
}

// Наближене значення інтеграла функції f(k, x) від a до b
double integrate(int k, double a, double b) {
    //{{ return 0;
    const int n = 200000;  // метод Сімпсона, парна кількість відрізків
    double h = (b - a) / n;
    double s = f(k, a) + f(k, b);
    for (int i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(k, a + i * h);
    return s * h / 3;
    //}}
}

int main() {
    int k;
    double a, b;
    cin >> k >> a >> b;
    printf("%.6f\n", integrate(k, a, b));
    return 0;
}
`,
    idea: `Метод Сімпсона: на кожній парі сусідніх відрізків функцію наближаємо параболою через три точки. Звідси ваги 1, 4, 2, 4, …, 2, 4, 1 і множник <code>h/3</code>. Похибка — O(h⁴), тож 2·10⁵ відрізків дають точність далеко за межами потрібних 10⁻⁵. Якщо <code>a &gt; b</code>, крок <code>h</code> від'ємний, і знак виходить правильним автоматично.`,
    complexity: 'O(n)',
  },

  {
    id: 'newton-method',
    variant: 'Варіант 4',
    title: 'Метод дотичних (Ньютона)',
    difficulty: 'easy',
    tags: ['ітераційні методи', 'многочлени'],
    wiki: [{ page: "Метод Ньютона", match: "методом дотичних" }, { page: "Схема Горнера" }],
    statement: `
<p>Розв'яжіть наближено нелінійне рівняння <code>f(x) = 0</code> методом дотичних:</p>
<p class="formula">x<sub>k+1</sub> = x<sub>k</sub> − f(x<sub>k</sub>) / f′(x<sub>k</sub>)</p>
<p>Функція <code>f</code> — многочлен, заданий коефіцієнтами. Ітерації починайте з початкового наближення <code>x<sub>0</sub></code>.</p>`,
    input: polyInput + ` У третьому — початкове наближення <code>x<sub>0</sub></code>.`,
    output: `Корінь, до якого збігається метод, з шістьма знаками після коми.`,
    constraints: ['1 ≤ n ≤ 10', 'гарантується, що з точки x<sub>0</sub> метод збігається до простого кореня'],
    checker: 'float',
    eps: 1e-5,
    tests: [
      { in: '2\n1 0 -2\n1', expect: '1.414214' },
      { in: '3\n2 -4 -22 24\n5', expect: '4.000000' },
      '3\n1 -1 -2\n1.5', '3\n1 0 -2 -5\n2', '2\n1 0 -612\n10', '5\n1 0 0 0 0 -3\n1', '3\n2 -4 -22 24\n-5',
      '3\n2 -4 -22 24\n0.5', '4\n1 0 -10 0 9\n4', '1\n3 -7\n0', '3\n1 0 1 1\n0', '6\n1 0 0 0 0 -1 -1\n1.5',
    ],
    explain: ['Корінь √2 ≈ 1.414214.', '2x³ − 4x² − 22x + 24 = 2(x − 1)(x − 4)(x + 3); з x₀ = 5 метод збігається до кореня 4.'],
    solution: String.raw`
#include <cmath>
#include <cstdio>
#include <iostream>
#include <vector>
using namespace std;

//[[
// схема Горнера: одночасно обчислюємо f(x) і f'(x)
void evaluate(const vector<double>& c, double x, double& f, double& df) {
    f = 0;
    df = 0;
    for (double coef : c) {
        df = df * x + f;
        f = f * x + coef;
    }
}

//]]
// Корінь многочлена (c[0] — старший коефіцієнт), знайдений методом Ньютона з точки x0
double newton(const vector<double>& c, double x0) {
    //{{ return 0;
    double x = x0;
    for (int it = 0; it < 1000; it++) {
        double f, df;
        evaluate(c, x, f, df);
        if (df == 0) break;
        double next = x - f / df;
        if (fabs(next - x) < 1e-12) return next;
        x = next;
    }
    return x;
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<double> c(n + 1);
    for (auto& v : c) cin >> v;
    double x0;
    cin >> x0;
    printf("%.6f\n", newton(c, x0));
    return 0;
}
`,
    idea: `На кожному кроці замінюємо функцію її дотичною в точці <code>x<sub>k</sub></code> і беремо точку перетину дотичної з віссю абсцис. Значення многочлена і його похідної зручно обчислювати одночасно схемою Горнера. Біля простого кореня метод збігається квадратично — кількість правильних цифр подвоюється з кожною ітерацією.`,
    complexity: 'O(n · k)',
  },

  {
    id: 'bisection',
    variant: 'Варіант 9',
    title: 'Метод бісекції',
    difficulty: 'easy',
    tags: ['ітераційні методи', 'двійковий пошук'],
    wiki: [{ page: "Метод бісекції", match: "методом бісекції" }],
    statement: `
<p>Розв'яжіть наближено нелінійне рівняння <code>f(x) = 0</code> методом бісекції.</p>
<p>Алгоритм: задано дві точки <code>a</code>, <code>b</code>, у яких функція має різні знаки. Обчислюємо значення функції в точці <code>c = (a + b) / 2</code>. Якщо <code>f(a)</code> і <code>f(c)</code> різних знаків, то <code>b = c</code>, інакше <code>a = c</code>. Повторюємо, доки відрізок не стане достатньо малим.</p>`,
    input: polyInput + ` У третьому — два числа <code>a &lt; b</code>.`,
    output: `Корінь рівняння на відрізку <code>[a, b]</code> з шістьма знаками після коми.`,
    constraints: ['1 ≤ n ≤ 10', 'f(a) · f(b) < 0', 'на [a, b] рівно один корінь'],
    checker: 'float',
    eps: 1e-5,
    tests: [
      { in: '2\n1 0 -2\n0 2', expect: '1.414214' },
      { in: '1\n5 3\n-10 10', expect: '-0.600000' },
      '3\n1 -1 -2\n1 2', '3\n1 0 -2 -5\n2 3', '3\n2 -4 -22 24\n0 2', '5\n1 -1 0 0 0 -1\n1 2', '4\n1 0 -10 0 9\n2 5',
      '3\n1 0 1 1\n-1 0', '3\n0.001 0 0 -1000\n0 200', '4\n1 -2 -3 1 5\n1.3 3', '6\n1 0 0 0 0 -1 -1\n1 2',
    ],
    solution: String.raw`
#include <cstdio>
#include <iostream>
#include <vector>
using namespace std;

//[[
double value(const vector<double>& c, double x) {
    double r = 0;
    for (double coef : c) r = r * x + coef;  // схема Горнера
    return r;
}

//]]
// Корінь многочлена (c[0] — старший коефіцієнт) на відрізку [a, b], знайдений методом бісекції
double bisection(const vector<double>& c, double a, double b) {
    //{{ return 0;
    double fa = value(c, a);
    for (int it = 0; it < 200 && b - a > 1e-12; it++) {
        double m = (a + b) / 2;
        double fm = value(c, m);
        if ((fa < 0) != (fm < 0) || fm == 0)
            b = m;
        else {
            a = m;
            fa = fm;
        }
    }
    return (a + b) / 2;
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<double> c(n + 1);
    for (auto& v : c) cin >> v;
    double a, b;
    cin >> a >> b;
    printf("%.6f\n", bisection(c, a, b));
    return 0;
}
`,
    idea: `Інваріант: на кінцях поточного відрізка функція має різні знаки, отже корінь усередині (за теоремою про проміжне значення). Кожна ітерація вдвічі зменшує відрізок, тож для точності ε потрібно <code>log₂((b − a)/ε)</code> кроків. Порівнюємо знаки, а не добуток <code>f(a)·f(c)</code>, — так не буде переповнення чи втрати точності для великих значень.`,
    complexity: 'O(n · log((b − a)/ε))',
  },

  {
    id: 'least-squares',
    variant: 'Варіант 14 (*)',
    title: 'Метод найменших квадратів',
    difficulty: 'medium',
    tags: ['апроксимація', 'статистика'],
    wiki: [{ page: "Метод найменших квадратів", match: "методом найменших квадратів" }],
    statement: `
<p>Дано значення функції в <code>n</code> точках: пари <code>(x<sub>i</sub>, y<sub>i</sub>)</code>. Знайдіть лінійну функцію <code>y = a·x + b</code>, яка найкраще апроксимує ці дані за методом найменших квадратів, тобто мінімізує</p>
<p class="formula">Σ (a·x<sub>i</sub> + b − y<sub>i</sub>)²</p>`,
    input: `У першому рядку — число <code>n</code>. Далі <code>n</code> рядків по два дійсних числа <code>x<sub>i</sub> y<sub>i</sub></code>.`,
    output: `Два числа <code>a</code> і <code>b</code> з чотирма знаками після коми.`,
    constraints: ['2 ≤ n ≤ 1000', '|x<sub>i</sub>|, |y<sub>i</sub>| ≤ 1000', 'не всі x<sub>i</sub> однакові'],
    checker: 'float',
    eps: 1e-4,
    tests: [
      { in: '3\n0 1\n1 3\n2 5', expect: '2.0000 1.0000' },
      { in: '4\n0 0\n1 1\n2 1\n3 2' },
      '2\n1 1\n3 2', '5\n-2 4\n-1 1\n0 0\n1 1\n2 4', '3\n0 5\n1 5\n2 5', '4\n10 -3\n20 -7.5\n30 -11\n40 -15.5',
      ...[20, 200, 1000].map((n) => {
        const a = g.real(-5, 5), b = g.real(-50, 50);
        const rows = Array.from({ length: n }, () => {
          const x = g.real(-100, 100);
          return `${x} ${(a * x + b + g.real(-10, 10)).toFixed(2)}`;
        });
        return `${n}\n${rows.join('\n')}`;
      }),
    ],
    solution: String.raw`
#include <cstdio>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Коефіцієнти {a, b} прямої y = a·x + b за методом найменших квадратів
pair<double, double> fitLine(const vector<double>& x, const vector<double>& y) {
    //{{ return {0, 0};
    int n = x.size();
    double sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (int i = 0; i < n; i++) {
        sx += x[i];
        sy += y[i];
        sxx += x[i] * x[i];
        sxy += x[i] * y[i];
    }
    // розв'язок нормальних рівнянь: a·Σx² + b·Σx = Σxy,  a·Σx + b·n = Σy
    double a = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return {a, (sy - a * sx) / n};
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<double> x(n), y(n);
    for (int i = 0; i < n; i++) cin >> x[i] >> y[i];
    pair<double, double> line = fitLine(x, y);
    printf("%.4f %.4f\n", line.first, line.second);
    return 0;
}
`,
    idea: `Сума квадратів — квадратична функція від <code>a</code> і <code>b</code>. Прирівнявши її частинні похідні до нуля, отримуємо систему двох лінійних «нормальних рівнянь». Для її розв'язку достатньо чотирьох сум: Σx, Σy, Σx², Σxy, які обчислюються за один прохід.`,
    complexity: 'O(n)',
  },

  {
    id: 'interpolation',
    variant: 'Варіант 20 (*)',
    title: 'Інтерполяційний многочлен',
    difficulty: 'hard',
    tags: ['інтерполяція', 'многочлени'],
    wiki: [{ page: "Многочлен Лагранжа", match: "формулою Лагранжа" }, { page: "Інтерполяція" }],
    statement: `
<p>Дано <code>N</code> пар <code>(x<sub>i</sub>, y<sub>i</sub>)</code> з різними <code>x<sub>i</sub></code>. Знайдіть многочлен степеня не вище <code>N − 1</code>, графік якого проходить через усі ці точки.</p>
<p>Можна скористатися формулою Лагранжа:</p>
<p class="formula">P(x) = Σ<sub>i</sub> y<sub>i</sub> · Π<sub>j≠i</sub> (x − x<sub>j</sub>) / (x<sub>i</sub> − x<sub>j</sub>)</p>
<p>але потрібно вивести саме <b>коефіцієнти</b> многочлена, тож добутки доведеться розкрити.</p>`,
    input: `У першому рядку — число <code>N</code>. Далі <code>N</code> рядків по два цілих числа <code>x<sub>i</sub> y<sub>i</sub></code>.`,
    output: `<code>N</code> коефіцієнтів многочлена, починаючи з коефіцієнта при <code>x<sup>N−1</sup></code> і закінчуючи вільним членом, з чотирма знаками після коми через пробіл.`,
    constraints: ['1 ≤ N ≤ 8', '|x<sub>i</sub>| ≤ 10, усі x<sub>i</sub> різні', '|y<sub>i</sub>| ≤ 1000'],
    checker: 'float',
    eps: 1e-4,
    tests: [
      { in: '3\n0 1\n1 2\n2 5', expect: '1.0000 0.0000 1.0000' },
      { in: '2\n1 3\n3 7', expect: '2.0000 1.0000' },
      '1\n5 7', '4\n-1 -1\n0 0\n1 1\n2 8', '3\n-2 0\n0 -4\n2 0', '5\n-2 3\n-1 -1\n0 2\n1 0\n3 5',
      ...[4, 6, 7, 8, 8].map((n) => {
        const xs = g.shuffle(Array.from({ length: 21 }, (_, i) => i - 10)).slice(0, n);
        return `${n}\n${xs.map((x) => `${x} ${g.int(-1000, 1000)}`).join('\n')}`;
      }),
    ],
    solution: String.raw`
#include <algorithm>
#include <cstdio>
#include <iostream>
#include <vector>
using namespace std;

// Коефіцієнти інтерполяційного многочлена від старшого степеня до вільного члена
vector<double> interpolate(const vector<double>& x, const vector<double>& y) {
    //{{ return vector<double>(x.size(), 0);
    int n = x.size();
    vector<double> result(n, 0);  // result[k] — коефіцієнт при x^k
    for (int i = 0; i < n; i++) {
        // базисний многочлен Лагранжа L_i(x)
        vector<double> basis(1, 1.0);
        double denom = 1;
        for (int j = 0; j < n; j++) {
            if (j == i) continue;
            vector<double> next(basis.size() + 1, 0);  // множимо на (x - x_j)
            for (size_t k = 0; k < basis.size(); k++) {
                next[k + 1] += basis[k];
                next[k] -= basis[k] * x[j];
            }
            basis = next;
            denom *= x[i] - x[j];
        }
        for (int k = 0; k < n; k++) result[k] += y[i] * basis[k] / denom;
    }
    reverse(result.begin(), result.end());
    return result;
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<double> x(n), y(n);
    for (int i = 0; i < n; i++) cin >> x[i] >> y[i];
    vector<double> c = interpolate(x, y);
    for (size_t k = 0; k < c.size(); k++) printf("%.4f%c", c[k], k + 1 < c.size() ? ' ' : '\n');
    return 0;
}
`,
    idea: `Для кожного <code>i</code> будуємо базисний многочлен Лагранжа, послідовно множачи многочлен-масив коефіцієнтів на <code>(x − x<sub>j</sub>)</code>: множення на <code>x</code> — зсув масиву, множення на <code>−x<sub>j</sub></code> — масштабування. Далі ділимо на <code>Π(x<sub>i</sub> − x<sub>j</sub>)</code>, домножуємо на <code>y<sub>i</sub></code> і додаємо до результату.`,
    complexity: 'O(N³)',
  },
];
