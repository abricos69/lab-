const { Gen } = require('../tools/gen');
const g = new Gen(202);

const pts = (n, lo, hi) => Array.from({ length: n }, () => `${g.int(lo, hi)} ${g.int(lo, hi)}`).join('\n');

// Випадковий простий багатокутник: точки, відсортовані за кутом навколо центру
function starPolygon(n, R) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n + g.next() * (Math.PI / n) * 0.8;
    const r = R * (0.3 + 0.7 * g.next());
    p.push(`${Math.round(r * Math.cos(a))} ${Math.round(r * Math.sin(a))}`);
  }
  return [...new Set(p)];
}

module.exports = [
  {
    id: 'point-in-triangle',
    variant: 'Варіант 1',
    title: 'Точка і трикутник',
    difficulty: 'easy',
    tags: ['геометрія', 'векторний добуток'],
    wiki: [{ page: "Векторний добуток", match: "векторний добуток" }],
    statement: `
<p>Задаються три пари чисел — вершини трикутника на площині, і ще одна пара чисел — точка <code>P</code>.</p>
<p>Визначте, чи лежить точка всередині трикутника, на одному з його ребер, чи зовні.</p>`,
    input: `У першому рядку — шість цілих чисел <code>x1 y1 x2 y2 x3 y3</code>, координати вершин трикутника. У другому — два цілих числа <code>px py</code>.`,
    output: `<code>INSIDE</code>, якщо точка строго всередині, <code>BORDER</code>, якщо на межі (на ребрі або у вершині), <code>OUTSIDE</code> — якщо зовні.`,
    constraints: ['|координати| ≤ 10<sup>4</sup>', 'трикутник невироджений'],
    note: `Координати цілі — використовуйте цілочисельний векторний добуток, щоб уникнути похибок порівняння дійсних чисел.`,
    tests: [
      { in: '0 0 4 0 0 4\n1 1', expect: 'INSIDE' },
      { in: '0 0 4 0 0 4\n2 2', expect: 'BORDER' },
      { in: '0 0 4 0 0 4\n3 3', expect: 'OUTSIDE' },
      '0 0 4 0 0 4\n0 0', '0 0 4 0 0 4\n8 0', '0 0 4 0 0 4\n-1 2', '10 10 -10 10 0 -10\n0 0',
      '-10000 -10000 10000 -10000 0 10000\n0 9999', '-10000 -10000 10000 -10000 0 10000\n1 9999',
      '5 1 1 5 9 9\n5 5', '1 1 3 7 2 4\n2 3', '0 0 6 3 2 1\n4 2', '0 0 1 1 1 0\n2 2',
      ...Array.from({ length: 4 }, () => `${pts(3, -50, 50).replace(/\n/g, ' ')}\n${g.int(-50, 50)} ${g.int(-50, 50)}`),
    ],
    solution: String.raw`
#include <iostream>
#include <string>
using namespace std;

struct Point {
    long long x, y;
};

//[[
// орієнтація трійки (a, b, c): > 0 — поворот проти годинникової стрілки
long long cross(Point a, Point b, Point c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

//]]
// Положення точки p відносно трикутника abc: "INSIDE", "BORDER" або "OUTSIDE"
string locate(Point a, Point b, Point c, Point p) {
    //{{ return "";
    long long d1 = cross(a, b, p), d2 = cross(b, c, p), d3 = cross(c, a, p);
    bool hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    bool hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    if (hasNeg && hasPos) return "OUTSIDE";
    if (d1 == 0 || d2 == 0 || d3 == 0) return "BORDER";
    return "INSIDE";
    //}}
}

int main() {
    Point a, b, c, p;
    cin >> a.x >> a.y >> b.x >> b.y >> c.x >> c.y >> p.x >> p.y;
    cout << locate(a, b, c, p) << endl;
    return 0;
}
`,
    idea: `Для кожного ребра обчислюємо знак векторного добутку (ребро × вектор до точки). Точка всередині, якщо всі три знаки однакові. Якщо знаки різні — точка зовні (навіть якщо один із добутків нульовий: тоді точка лежить на продовженні ребра). Інакше хоч один нуль означає, що точка на межі.`,
    complexity: 'O(1)',
  },

  {
    id: 'polygon-area',
    variant: 'Варіант 8',
    title: 'Площа і периметр багатокутника',
    difficulty: 'easy',
    tags: ['геометрія', 'формула Гаусса'],
    wiki: [{ page: "Формула площі Гаусса", match: "формулою Гаусса" }],
    statement: `
<p>Задаються <code>n</code> пар чисел — вершини багатокутника без самоперетинів у порядку обходу (за або проти годинникової стрілки).</p>
<p>Знайдіть його площу та периметр. Площу обчислюйте за формулою Гаусса (формулою шнурування):</p>
<p class="formula">S = ½ · |Σ (x<sub>i</sub> · y<sub>i+1</sub> − x<sub>i+1</sub> · y<sub>i</sub>)|,&nbsp; де вершина n+1 — це вершина 1.</p>`,
    input: `У першому рядку — число <code>n</code>. Далі <code>n</code> рядків по два цілих числа <code>x y</code>.`,
    output: `Два дійсних числа через пробіл — площа та периметр, з трьома знаками після коми.`,
    constraints: ['3 ≤ n ≤ 1000', '|координати| ≤ 10<sup>4</sup>'],
    checker: 'float',
    eps: 1e-3,
    tests: [
      { in: '4\n0 0\n4 0\n4 3\n0 3', expect: '12.000 14.000' },
      { in: '3\n0 0\n3 0\n0 4', expect: '6.000 12.000' },
      '5\n0 0\n2 0\n2 2\n1 3\n0 2', '6\n0 0\n4 0\n4 1\n1 1\n1 4\n0 4', '4\n0 0\n0 5\n5 5\n5 0',
      '3\n-10000 -10000\n10000 -10000\n0 10000', '8\n0 0\n2 0\n2 1\n3 1\n3 3\n1 3\n1 2\n0 2',
      ...[10, 60, 400, 1000].map((n) => {
        const p = starPolygon(n, 9000);
        return `${p.length}\n${p.join('\n')}`;
      }),
    ],
    solution: String.raw`
#include <cmath>
#include <cstdio>
#include <iostream>
#include <vector>
using namespace std;

struct Point {
    long long x, y;
};

// Площа багатокутника (вершини в порядку обходу)
double area(const vector<Point>& p) {
    //{{ return 0;
    long long twice = 0;  // подвоєна орієнтована площа — ціле число
    for (size_t i = 0; i < p.size(); i++) {
        const Point& a = p[i];
        const Point& b = p[(i + 1) % p.size()];
        twice += a.x * b.y - b.x * a.y;
    }
    return fabs(double(twice)) / 2;
    //}}
}

// Периметр багатокутника
double perimeter(const vector<Point>& p) {
    //{{ return 0;
    double sum = 0;
    for (size_t i = 0; i < p.size(); i++) {
        const Point& a = p[i];
        const Point& b = p[(i + 1) % p.size()];
        sum += hypot(double(b.x - a.x), double(b.y - a.y));
    }
    return sum;
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<Point> p(n);
    for (auto& q : p) cin >> q.x >> q.y;
    printf("%.3f %.3f\n", area(p), perimeter(p));
    return 0;
}
`,
    idea: `Формула шнурування дає орієнтовану площу: її знак залежить від напрямку обходу, тому беремо модуль. Для цілих координат подвоєна площа ціла — накопичуємо її в <code>long long</code> без похибок. Периметр — сума довжин ребер, включно з ребром від останньої вершини до першої.`,
    complexity: 'O(n)',
  },

  {
    id: 'segment-intersection',
    variant: 'Варіант 5, вибраний алгоритм 1',
    title: 'Перетин двох відрізків',
    difficulty: 'medium',
    tags: ['геометрія', 'формули Крамера'],
    wiki: [{ page: "Метод Крамера", match: "формулами Крамера" }],
    statement: `
<p>Задаються два відрізки на площині. Якщо вони перетинаються, виведіть їхню точку перетину.</p>
<p>Точку перетину прямих, заданих двома точками, зручно шукати як розв'язок системи <code>A<sub>i</sub>x + B<sub>i</sub>y + C<sub>i</sub> = 0</code> за формулами Крамера (див. вибраний алгоритм 1 у лабораторній). Але для відрізків потрібно ще перевірити, що точка належить обом відрізкам, і окремо розглянути випадок, коли відрізки лежать на одній прямій.</p>`,
    input: `Два рядки по чотири цілих числа: <code>x1 y1 x2 y2</code> — кінці першого відрізка, <code>x3 y3 x4 y4</code> — кінці другого.`,
    output: `<ul>
<li><code>NO</code> — якщо відрізки не мають спільних точок;</li>
<li><code>OVERLAP</code> — якщо відрізки мають безліч спільних точок (лежать на одній прямій і перекриваються);</li>
<li>інакше — координати єдиної спільної точки з чотирма знаками після коми.</li>
</ul>`,
    constraints: ['|координати| ≤ 10<sup>4</sup>', 'кожен відрізок має ненульову довжину'],
    checker: 'float',
    eps: 1e-4,
    tests: [
      { in: '0 0 4 4\n0 4 4 0', expect: '2.0000 2.0000' },
      { in: '0 0 1 1\n2 2 3 5', expect: 'NO' },
      { in: '0 0 4 0\n2 0 6 0', expect: 'OVERLAP' },
      '0 0 2 0\n2 0 5 0', '0 0 2 0\n3 0 5 0', '0 0 4 0\n2 0 2 5', '0 0 4 0\n2 1 2 5', '0 0 0 5\n0 5 0 10',
      '0 0 10 10\n3 3 7 7', '-5 -3 7 4\n-2 6 3 -8', '1 1 4 4\n1 2 4 5', '0 0 3 1\n1 3 2 -5', '0 0 10000 1\n0 1 10000 0',
      '0 0 5 5\n5 5 9 1', '3 3 3 9\n3 1 3 2',
      ...Array.from({ length: 4 }, () => `${pts(2, -20, 20).replace(/\n/g, ' ')}\n${pts(2, -20, 20).replace(/\n/g, ' ')}`),
    ],
    solution: String.raw`
#include <algorithm>
#include <cstdio>
#include <iostream>
#include <string>
using namespace std;

struct Point {
    long long x, y;
};

// Допоміжна функція: точка у форматі відповіді
string formatPoint(double x, double y) {
    char buf[64];
    snprintf(buf, sizeof buf, "%.4f %.4f", x, y);
    return buf;
}

//[[
bool operator<(const Point& a, const Point& b) { return a.x < b.x || (a.x == b.x && a.y < b.y); }
bool operator==(const Point& a, const Point& b) { return a.x == b.x && a.y == b.y; }

long long cross(Point o, Point a, Point b) {
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}
int sign(long long v) { return (v > 0) - (v < 0); }

//]]
// Перетин відрізків ab і cd: "NO", "OVERLAP" або координати точки (через formatPoint)
string intersect(Point a, Point b, Point c, Point d) {
    //{{ return "";
    long long d1 = cross(c, d, a), d2 = cross(c, d, b);
    long long d3 = cross(a, b, c), d4 = cross(a, b, d);
    if (d1 == 0 && d2 == 0 && d3 == 0 && d4 == 0) {
        // усі чотири точки на одній прямій: перетинаємо «інтервали» точок
        if (b < a) swap(a, b);
        if (d < c) swap(c, d);
        Point lo = max(a, c), hi = min(b, d);
        if (lo < hi) return "OVERLAP";
        if (lo == hi) return formatPoint(lo.x, lo.y);
        return "NO";
    }
    if (sign(d1) * sign(d2) > 0 || sign(d3) * sign(d4) > 0) return "NO";
    // A·x + B·y = C для кожної прямої, далі формули Крамера
    long long A1 = b.y - a.y, B1 = a.x - b.x, C1 = A1 * a.x + B1 * a.y;
    long long A2 = d.y - c.y, B2 = c.x - d.x, C2 = A2 * c.x + B2 * c.y;
    double det = double(A1 * B2 - A2 * B1);
    return formatPoint((B2 * C1 - B1 * C2) / det, (A1 * C2 - A2 * C1) / det);
    //}}
}

int main() {
    Point a, b, c, d;
    cin >> a.x >> a.y >> b.x >> b.y >> c.x >> c.y >> d.x >> d.y;
    cout << intersect(a, b, c, d) << endl;
    return 0;
}
`,
    idea: `Відрізки AB і CD перетинаються, якщо A і B лежать по різні боки (або на) прямої CD, і навпаки — це перевіряється знаками векторних добутків у цілих числах. Якщо всі чотири добутки нульові, відрізки колінеарні: упорядковуємо кінці кожного відрізка лексикографічно й перетинаємо проміжки. Інакше точка єдина, і її знаходимо формулами Крамера.`,
    complexity: 'O(1)',
  },

  {
    id: 'polygon-convexity',
    variant: 'Варіант 3',
    title: 'Перевірка опуклості багатокутника',
    difficulty: 'medium',
    tags: ['геометрія', 'векторний добуток'],
    wiki: [{ page: "Опуклий многокутник", match: "опуклості" }],
    statement: `
<p>Задаються <code>n</code> пар чисел — вершини простого (без самоперетинів) багатокутника в порядку обходу.</p>
<p>Напишіть програму перевірки його опуклості.</p>`,
    input: `У першому рядку — число <code>n</code>. Далі <code>n</code> рядків по два цілих числа <code>x y</code>.`,
    output: `<code>YES</code>, якщо багатокутник опуклий, інакше <code>NO</code>.`,
    constraints: ['3 ≤ n ≤ 10<sup>4</sup>', '|координати| ≤ 10<sup>4</sup>', 'багатокутник простий і невироджений', 'три послідовні вершини можуть лежати на одній прямій'],
    tests: [
      { in: '4\n0 0\n4 0\n4 4\n0 4', expect: 'YES' },
      { in: '5\n0 0\n4 0\n2 1\n4 4\n0 4', expect: 'NO' },
      '3\n0 0\n5 1\n2 7', '4\n0 0\n0 4\n4 4\n4 0', '6\n0 0\n2 0\n4 0\n4 4\n2 4\n0 4',
      '6\n0 0\n4 0\n4 1\n1 1\n1 4\n0 4', '5\n2 0\n4 1\n3 3\n1 3\n0 1', '5\n2 0\n4 1\n3 3\n2 1\n0 1',
      ...[50, 1000, 10000].map((n) => {
        const pts = [];
        for (let i = 0; i < n; i++) {
          const a = (2 * Math.PI * i) / n;
          pts.push(`${Math.round(10000 * Math.cos(a))} ${Math.round(10000 * Math.sin(a))}`);
        }
        const u = [...new Set(pts)];
        return `${u.length}\n${u.join('\n')}`;
      }),
      ...[12, 100].map((n) => {
        const p = starPolygon(n, 9000);
        return `${p.length}\n${p.join('\n')}`;
      }),
    ],
    solution: String.raw`
#include <iostream>
#include <vector>
using namespace std;

struct Point {
    long long x, y;
};

// Повертає true, якщо простий багатокутник p опуклий
bool isConvex(const vector<Point>& p) {
    //{{ return false;
    size_t n = p.size();
    bool pos = false, neg = false;
    for (size_t i = 0; i < n; i++) {
        const Point& a = p[i];
        const Point& b = p[(i + 1) % n];
        const Point& c = p[(i + 2) % n];
        long long cr = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
        if (cr > 0) pos = true;
        if (cr < 0) neg = true;
    }
    return !(pos && neg);
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<Point> p(n);
    for (auto& q : p) cin >> q.x >> q.y;
    cout << (isConvex(p) ? "YES" : "NO") << endl;
    return 0;
}
`,
    idea: `Простий багатокутник опуклий тоді й лише тоді, коли при обході всі повороти в одному напрямку. Знак повороту в кожній вершині — знак векторного добутку двох сусідніх ребер. Нульові добутки (колінеарні вершини) не впливають на відповідь. Обчислення в <code>long long</code> дають точний знак без похибок.`,
    complexity: 'O(n)',
  },

  {
    id: 'triangle-circles',
    variant: 'Варіант 10',
    title: 'Вписане і описане коло',
    difficulty: 'medium',
    tags: ['геометрія', 'дійсні числа'],
    wiki: [{ page: "Вписане коло", match: "вписаного" }, { page: "Описане коло", match: "описаного" }],
    statement: `
<p>Дано трикутник. Визначте центр і радіус вписаного та описаного кола.</p>`,
    input: `Шість дійсних чисел <code>x1 y1 x2 y2 x3 y3</code> — координати вершин трикутника.`,
    output: `У першому рядку — центр і радіус вписаного кола (<code>x y r</code>), у другому — центр і радіус описаного кола (<code>x y R</code>). Усі числа з чотирма знаками після коми.`,
    constraints: ['|координати| ≤ 1000', 'трикутник невироджений'],
    checker: 'float',
    eps: 1e-4,
    tests: [
      { in: '0 0 3 0 0 4', expect: '1.0000 1.0000 1.0000\n1.5000 2.0000 2.5000' },
      { in: '0 0 2 0 1 1.7320508', },
      '-1 -1 1 -1 0 5', '0 0 10 0 5 1', '1.5 2.5 -3.25 4 0 -7', '100 200 -300 400 500 -600', '0 0 1 0 1000 1',
      ...Array.from({ length: 4 }, () => Array.from({ length: 6 }, () => g.real(-100, 100, 2)).join(' ')),
    ],
    solution: String.raw`
#include <cmath>
#include <cstdio>
#include <iostream>
using namespace std;

struct Point {
    double x, y;
};

struct Circle {
    double x, y, r;  // центр і радіус
};

//[[
// площа трикутника
double area(Point a, Point b, Point c) {
    return fabs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) / 2;
}

//]]
// Вписане коло трикутника abc
Circle incircle(Point A, Point B, Point C) {
    //{{ return {0, 0, 0};
    // довжини сторін, протилежних вершинам A, B, C
    double a = hypot(B.x - C.x, B.y - C.y);
    double b = hypot(C.x - A.x, C.y - A.y);
    double c = hypot(A.x - B.x, A.y - B.y);
    double p = a + b + c;
    // центр — середнє вершин, зважене довжинами протилежних сторін
    return {(a * A.x + b * B.x + c * C.x) / p, (a * A.y + b * B.y + c * C.y) / p, 2 * area(A, B, C) / p};
    //}}
}

// Описане коло трикутника abc
Circle circumcircle(Point A, Point B, Point C) {
    //{{ return {0, 0, 0};
    // центр — перетин серединних перпендикулярів
    double d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    double a2 = A.x * A.x + A.y * A.y, b2 = B.x * B.x + B.y * B.y, c2 = C.x * C.x + C.y * C.y;
    double ux = (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d;
    double uy = (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d;
    return {ux, uy, hypot(A.x - ux, A.y - uy)};
    //}}
}

int main() {
    Point a, b, c;
    cin >> a.x >> a.y >> b.x >> b.y >> c.x >> c.y;
    Circle in = incircle(a, b, c), out = circumcircle(a, b, c);
    printf("%.4f %.4f %.4f\n%.4f %.4f %.4f\n", in.x, in.y, in.r, out.x, out.y, out.r);
    return 0;
}
`,
    idea: `Центр вписаного кола — точка перетину бісектрис; її координати — зважене середнє вершин з вагами, що дорівнюють довжинам протилежних сторін. Радіус <code>r = S / p</code>, де <code>p</code> — півпериметр. Центр описаного кола рівновіддалений від вершин; розв'язавши систему <code>|U−A| = |U−B| = |U−C|</code>, отримуємо явну формулу зі знаменником <code>2·[векторний добуток]</code>.`,
    complexity: 'O(1)',
  },

  {
    id: 'convex-hull',
    variant: 'Варіант 13 ●',
    title: 'Опукла оболонка',
    difficulty: 'hard',
    tags: ['геометрія', 'сортування', 'стек'],
    wiki: [{ page: "Опукла оболонка", match: "опуклу оболонку" }, { page: "Convex hull algorithms", lang: 'en' }],
    statement: `
<p>Дано <code>n</code> точок на площині. Побудуйте їх опуклу оболонку — найменший опуклий багатокутник, що містить усі точки.</p>
<p>Вершини оболонки виведіть <b>проти годинникової стрілки</b>, починаючи з точки з найменшою координатою <code>x</code> (а серед таких — з найменшою <code>y</code>). Точки, що лежать на сторонах оболонки, але не є її вершинами, не виводьте.</p>`,
    input: `У першому рядку — число <code>n</code>. Далі <code>n</code> рядків по два цілих числа <code>x y</code>. Точки можуть повторюватися.`,
    output: `У першому рядку — кількість вершин оболонки <code>k</code>. Далі <code>k</code> рядків з координатами вершин. Якщо всі точки збігаються, оболонка складається з однієї точки; якщо лежать на одній прямій — з двох кінцевих точок.`,
    constraints: ['1 ≤ n ≤ 10<sup>4</sup>', '|координати| ≤ 10<sup>4</sup>'],
    tests: [
      { in: '6\n0 0\n2 0\n1 1\n2 2\n0 2\n1 0', expect: '4\n0 0\n2 0\n2 2\n0 2' },
      { in: '5\n3 1\n0 0\n1 2\n2 4\n4 3', expect: '4\n0 0\n3 1\n4 3\n2 4' },
      '1\n5 5', '3\n1 1\n1 1\n1 1', '4\n0 0\n1 1\n2 2\n3 3', '2\n0 0\n0 5', '3\n0 0\n5 0\n0 5',
      '8\n0 0\n0 1\n0 2\n1 2\n2 2\n2 1\n2 0\n1 0',
      `30\n${pts(30, -10, 10)}`, `200\n${pts(200, -100, 100)}`, `3000\n${pts(3000, -10000, 10000)}`, `10000\n${pts(10000, -10000, 10000)}`,
      `10000\n${pts(10000, -3, 3)}`,
    ],
    solution: String.raw`
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Point {
    long long x, y;
};

//[[
bool operator<(const Point& a, const Point& b) { return a.x < b.x || (a.x == b.x && a.y < b.y); }
bool operator==(const Point& a, const Point& b) { return a.x == b.x && a.y == b.y; }

long long cross(const Point& o, const Point& a, const Point& b) {
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

//]]
// Вершини опуклої оболонки проти годинникової стрілки, починаючи з найлівішої (найнижчої серед них)
vector<Point> convexHull(vector<Point> p) {
    //{{ return {};
    sort(p.begin(), p.end());
    p.erase(unique(p.begin(), p.end()), p.end());
    int n = p.size();
    if (n == 1) return p;
    // алгоритм Ендрю: нижня оболонка зліва направо, верхня — справа наліво
    vector<Point> h(2 * n);
    int k = 0;
    for (int i = 0; i < n; i++) {
        while (k >= 2 && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    for (int i = n - 2, t = k + 1; i >= 0; i--) {
        while (k >= t && cross(h[k - 2], h[k - 1], p[i]) <= 0) k--;
        h[k++] = p[i];
    }
    h.resize(k - 1);  // остання точка збігається з першою
    return h;
    //}}
}

int main() {
    int n;
    cin >> n;
    vector<Point> p(n);
    for (auto& q : p) cin >> q.x >> q.y;
    vector<Point> h = convexHull(p);
    cout << h.size() << '\n';
    for (auto& q : h) cout << q.x << ' ' << q.y << '\n';
    return 0;
}
`,
    idea: `Алгоритм Ендрю (monotone chain). Сортуємо точки за <code>(x, y)</code>. Нижню частину оболонки будуємо зліва направо як стек: поки останні дві точки стека з новою точкою не дають лівого повороту, виштовхуємо вершину. Верхню частину будуємо так само, рухаючись справа наліво. Умова <code>cross ≤ 0</code> (а не <code>&lt; 0</code>) викидає колінеарні точки на сторонах.`,
    complexity: 'O(n log n)',
  },
];
