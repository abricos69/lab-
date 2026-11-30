// Детермінований генератор випадкових тестів (mulberry32), щоб збірка завжди давала ті самі дані.
class Gen {
  constructor(seed) {
    this.s = seed >>> 0;
  }
  next() {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(a, b) {
    return a + Math.floor(this.next() * (b - a + 1));
  }
  real(a, b, digits = 2) {
    return Number((a + this.next() * (b - a)).toFixed(digits));
  }
  pick(arr) {
    return arr[this.int(0, arr.length - 1)];
  }
  ints(n, a, b) {
    return Array.from({ length: n }, () => this.int(a, b));
  }
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Довге натуральне число з len цифр без провідних нулів
  bigDigits(len) {
    let s = String(this.int(1, 9));
    for (let i = 1; i < len; i++) s += this.int(0, 9);
    return s;
  }
  word(len, alphabet = 'abcdefghijklmnopqrstuvwxyz') {
    let s = '';
    for (let i = 0; i < len; i++) s += alphabet[this.int(0, alphabet.length - 1)];
    return s;
  }
}

module.exports = { Gen };
