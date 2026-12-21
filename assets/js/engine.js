/* Trickbook engine: every maths trick lives here once.
   The same file runs in the browser (live demos, practice, calculators)
   and in Node (the build script that writes the worked-example pages). */
(function (root) {
  'use strict';

  /* ---------- helpers ---------- */
  function mulberry32(seed) {
    var a = seed | 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function RNG(seed) {
    var f = mulberry32(seed);
    return {
      next: f,
      int: function (a, b) { return a + Math.floor(f() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
      chance: function (p) { return f() < p; }
    };
  }

  function R3(n) { return Math.round(n * 1000) / 1000; }
  function A(n) { return String(R3(n)); }
  function fmt(n) {
    if (typeof n !== 'number') { return String(n); }
    return String(R3(n)).replace('-', '\u2212');
  }
  function ds(n) { return String(Math.abs(n)).split('').map(Number); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function digitalRoot(n) { n = Math.abs(n); if (n === 0) { return 0; } return 1 + ((n - 1) % 9); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function yn(b) { return b ? 'yes' : 'no'; }

  /* ---------- trick definitions ---------- */
  var T = [];
  function add(t) { T.push(t); }

  var CAT = {
    mul: 'Multiplication',
    sq: 'Squares and Algebra',
    series: 'Series and Sums',
    pct: 'Percentages and Money',
    div: 'Divisibility',
    nt: 'Number Theory',
    day: 'Everyday Arithmetic'
  };

  /* ===== Multiplication ===== */
  add({
    id: 'times-11', cat: 'mul', level: 1, type: 'number',
    title: 'Multiply by 11',
    tag: 'Add neighbouring digits and the answer appears.',
    formula: 'ab \u00d7 11 = a | (a+b) | b',
    use: 'Quick bill totals when an item costs a two-digit amount and you buy 11 of them.',
    rule: [
      'Write the number with a gap between the digits.',
      'Keep the first and last digits at the two ends.',
      'Put the sum of each pair of neighbouring digits in the gaps.',
      'If a sum is 10 or more, carry the tens digit one place left.'
    ],
    why: ['Multiplying by 11 is multiplying by 10 and adding the number once more. Written in columns, every digit gets added to the digit next to it, which is exactly the neighbour-sum rule.'],
    mistakes: ['Forgetting to carry when a pair adds to 10 or more.', 'Dropping the last digit instead of keeping it at the right end.'],
    fields: ['Number'], ranges: [[10, 9999]],
    gen: function (r) { return [r.chance(0.75) ? r.int(12, 99) : r.int(100, 999)]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 11.'; },
    expect: function (i) { return A(i[0] * 11); },
    solve: function (i) {
      var n = i[0], d = ds(n), sums = [];
      for (var k = 0; k < d.length - 1; k++) { sums.push(d[k] + ' + ' + d[k + 1] + ' = ' + (d[k] + d[k + 1])); }
      return {
        steps: [
          'Spread the digits of ' + n + ' apart: ' + d.join('   ') + '. The first digit (' + d[0] + ') and last digit (' + d[d.length - 1] + ') stay at the ends.',
          'Add each pair of neighbours: ' + sums.join(', ') + '.',
          'Place those sums in the gaps. Wherever a sum is 10 or more, carry its tens digit to the left.',
          'Reading it off gives ' + n + ' \u00d7 11 = ' + (n * 11) + '.'
        ],
        ans: A(n * 11)
      };
    }
  });

  add({
    id: 'times-5', cat: 'mul', level: 1, type: 'number',
    title: 'Multiply by 5',
    tag: 'Multiply by 10, then halve.',
    formula: 'n \u00d7 5 = (n \u00d7 10) \u00f7 2',
    use: 'Pricing five identical items without a calculator.',
    rule: ['Put a zero after the number (that is n \u00d7 10).', 'Halve the result.'],
    why: ['5 is half of 10. Multiplying by 10 only shifts digits, and halving is easier than multiplying by 5 directly.'],
    mistakes: ['Halving first and forgetting to multiply by 10 afterwards.', 'Misplacing the zero when the number already ends in zero.'],
    fields: ['Number'], ranges: [[2, 99999]],
    gen: function (r) { return [r.int(12, 998)]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 5.'; },
    expect: function (i) { return A(i[0] * 5); },
    solve: function (i) {
      var n = i[0];
      return {
        steps: [
          '5 is half of 10, so multiply by 10 first: ' + n + ' \u00d7 10 = ' + (n * 10) + '.',
          'Now halve it: ' + (n * 10) + ' \u00f7 2 = ' + (n * 5) + '.',
          'So ' + n + ' \u00d7 5 = ' + (n * 5) + '.'
        ],
        ans: A(n * 5)
      };
    }
  });

  add({
    id: 'times-9', cat: 'mul', level: 1, type: 'number',
    title: 'Multiply by 9',
    tag: 'One less than ten times the number.',
    formula: 'n \u00d7 9 = n \u00d7 10 \u2212 n',
    use: 'Nine tickets, nine packs, nine hours: any time the count is 9.',
    rule: ['Multiply the number by 10 by adding a zero.', 'Subtract the original number.'],
    why: ['9 = 10 \u2212 1, so n \u00d7 9 = n \u00d7 10 \u2212 n \u00d7 1. The subtraction is the only real work.'],
    mistakes: ['Subtracting 9 instead of n.', 'Borrowing mistakes in the subtraction step.'],
    fields: ['Number'], ranges: [[2, 99999]],
    gen: function (r) { return [r.int(12, 899)]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 9.'; },
    expect: function (i) { return A(i[0] * 9); },
    solve: function (i) {
      var n = i[0];
      return {
        steps: [
          '9 is 10 \u2212 1. First compute ' + n + ' \u00d7 10 = ' + (n * 10) + '.',
          'Subtract one copy of ' + n + ': ' + (n * 10) + ' \u2212 ' + n + ' = ' + (n * 9) + '.',
          'So ' + n + ' \u00d7 9 = ' + (n * 9) + '.'
        ],
        ans: A(n * 9)
      };
    }
  });

  add({
    id: 'times-25', cat: 'mul', level: 1, type: 'number',
    title: 'Multiply by 25',
    tag: 'Multiply by 100, then halve twice.',
    formula: 'n \u00d7 25 = (n \u00d7 100) \u00f7 4',
    use: 'Quarter-based pricing, such as 25 paise or 25 cents per item.',
    rule: ['Add two zeros (n \u00d7 100).', 'Halve the result.', 'Halve again.'],
    why: ['25 is a quarter of 100. Dividing by 4 is the same as halving twice, and halving is easy to do in your head.'],
    mistakes: ['Dividing by 2 only once.', 'Adding one zero instead of two.'],
    fields: ['Number'], ranges: [[2, 99999]],
    gen: function (r) { return [r.int(12, 996)]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 25.'; },
    expect: function (i) { return A(i[0] * 25); },
    solve: function (i) {
      var n = i[0];
      return {
        steps: [
          '25 is a quarter of 100, so start with ' + n + ' \u00d7 100 = ' + (n * 100) + '.',
          'Halve it once: ' + (n * 100) + ' \u00f7 2 = ' + (n * 50) + '.',
          'Halve again: ' + (n * 50) + ' \u00f7 2 = ' + (n * 25) + '.',
          'So ' + n + ' \u00d7 25 = ' + (n * 25) + '.'
        ],
        ans: A(n * 25)
      };
    }
  });

  add({
    id: 'times-15', cat: 'mul', level: 1, type: 'number',
    title: 'Multiply by 15',
    tag: 'Ten times the number plus half of that.',
    formula: 'n \u00d7 15 = n \u00d7 10 + (n \u00d7 10) \u00f7 2',
    use: 'Fifteen-minute slots, fifteen-rupee items, or 15 units at any rate.',
    rule: ['Compute n \u00d7 10.', 'Take half of that to get n \u00d7 5.', 'Add the two parts.'],
    why: ['15 = 10 + 5, and n \u00d7 5 is half of n \u00d7 10. So the answer is n \u00d7 10 plus half of itself, which is 1.5 times n \u00d7 10.'],
    mistakes: ['Halving the original number instead of n \u00d7 10.', 'Adding the halves in the wrong column.'],
    fields: ['Number'], ranges: [[2, 99999]],
    gen: function (r) { return [r.int(12, 898)]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 15.'; },
    expect: function (i) { return A(i[0] * 15); },
    solve: function (i) {
      var n = i[0];
      return {
        steps: [
          '15 = 10 + 5. Start with ' + n + ' \u00d7 10 = ' + (n * 10) + '.',
          'Half of that is ' + n + ' \u00d7 5 = ' + (n * 5) + '.',
          'Add the parts: ' + (n * 10) + ' + ' + (n * 5) + ' = ' + (n * 15) + '.'
        ],
        ans: A(n * 15)
      };
    }
  });

  add({
    id: 'times-99', cat: 'mul', level: 1, type: 'number',
    title: 'Multiply by 99',
    tag: 'One hundred times the number, minus the number.',
    formula: 'n \u00d7 99 = n \u00d7 100 \u2212 n',
    use: 'Prices that end in 99, such as 99 rupees repeated across many items.',
    rule: ['Add two zeros to the number.', 'Subtract the number once.'],
    why: ['99 = 100 \u2212 1, so n \u00d7 99 = n \u00d7 100 \u2212 n.'],
    mistakes: ['Subtracting twice.', 'Adding only one zero.'],
    fields: ['Number'], ranges: [[2, 99999]],
    gen: function (r) { return [r.int(12, 899)]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 99.'; },
    expect: function (i) { return A(i[0] * 99); },
    solve: function (i) {
      var n = i[0];
      return {
        steps: [
          '99 is 100 \u2212 1. Compute ' + n + ' \u00d7 100 = ' + (n * 100) + '.',
          'Subtract one ' + n + ': ' + (n * 100) + ' \u2212 ' + n + ' = ' + (n * 99) + '.',
          'So ' + n + ' \u00d7 99 = ' + (n * 99) + '.'
        ],
        ans: A(n * 99)
      };
    }
  });

  add({
    id: 'times-101', cat: 'mul', level: 1, type: 'number',
    title: 'Multiply by 101',
    tag: 'Write a two-digit number twice.',
    formula: 'ab \u00d7 101 = abab',
    use: 'Spotting patterns in repeating numbers and checking quick estimates.',
    rule: ['For a two-digit number, write it twice side by side.', 'For longer numbers, use n \u00d7 100 + n.'],
    why: ['101 = 100 + 1, so n \u00d7 101 = n \u00d7 100 + n. For a two-digit n, shifting by two places and adding n repeats the digits.'],
    mistakes: ['Using the shortcut for numbers below 10, where a zero must be written between the copies.'],
    fields: ['Number'], ranges: [[10, 9999]],
    gen: function (r) { return [r.int(11, 499)]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 101.'; },
    expect: function (i) { return A(i[0] * 101); },
    solve: function (i) {
      var n = i[0];
      return {
        steps: [
          '101 = 100 + 1, so ' + n + ' \u00d7 101 = ' + n + ' \u00d7 100 + ' + n + '.',
          n + ' \u00d7 100 = ' + (n * 100) + '. Adding ' + n + ' gives ' + (n * 101) + '.',
          n < 100 ? 'For a two-digit number the result is the number written twice: ' + n + n + '.' : 'For longer numbers the number is not simply repeated, so use the sum above.'
        ],
        ans: A(n * 101)
      };
    }
  });

  add({
    id: 'near-100', cat: 'mul', level: 2, type: 'number',
    title: 'Numbers near 100',
    tag: 'Use how far each number is from 100.',
    formula: '(100+x)(100+y) = (100+x+y) \u00d7 100 + xy',
    use: 'Multiplying 98 \u00d7 97 or 103 \u00d7 104 in your head, common in estimation and sales totals.',
    rule: [
      'Find how far each number is from 100 (use a minus sign for numbers below 100).',
      'Add one number to the other number\u2019s distance. That gives the hundreds part.',
      'Multiply the two distances for the last part.',
      'Add: hundreds part \u00d7 100 + product of distances.'
    ],
    why: ['Write the numbers as 100 + x and 100 + y. Expanding gives 10000 + 100x + 100y + xy, which is (100 + x + y) \u00d7 100 + xy.'],
    mistakes: ['Forgetting that a minus times a minus is a plus.', 'Not adjusting when xy is negative.'],
    fields: ['First number', 'Second number'], ranges: [[80, 120], [80, 120]],
    valid: function (i) { return (i[0] === 100 || i[1] === 100) ? 'Pick numbers other than 100.' : ''; },
    gen: function (r) {
      var x = r.int(-12, 12), y = r.int(-12, 12);
      while (x === 0) { x = r.int(-12, 12); }
      while (y === 0) { y = r.int(-12, 12); }
      return [100 + x, 100 + y];
    },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 ' + i[1] + '.'; },
    expect: function (i) { return A(i[0] * i[1]); },
    solve: function (i) {
      var a = i[0], b = i[1], x = a - 100, y = b - 100, head = a + y, prod = x * y;
      return {
        steps: [
          'Distances from 100: ' + a + ' is ' + fmt(x) + ' and ' + b + ' is ' + fmt(y) + '.',
          'Cross-add: ' + a + ' + (' + fmt(y) + ') = ' + head + ' (this equals ' + b + ' + (' + fmt(x) + ') too). This is the hundreds part.',
          'Multiply the distances: (' + fmt(x) + ') \u00d7 (' + fmt(y) + ') = ' + fmt(prod) + '.',
          'Combine: ' + head + ' \u00d7 100 + (' + fmt(prod) + ') = ' + (head * 100) + ' ' + (prod < 0 ? '\u2212 ' + (-prod) : '+ ' + prod) + ' = ' + (a * b) + '.'
        ],
        ans: A(a * b)
      };
    }
  });

  add({
    id: 'same-tens', cat: 'mul', level: 2, type: 'number',
    title: 'Same tens, units add to 10',
    tag: 'Multiply the tens digit by one more than itself, then the units.',
    formula: '(10t+u)(10t+10\u2212u) = t(t+1) | u(10\u2212u)',
    use: 'Instant answers for pairs like 23 \u00d7 27 or 64 \u00d7 66.',
    rule: [
      'Check that both numbers have the same tens digit and the units digits add up to 10.',
      'Multiply the tens digit t by (t + 1). That is the front part.',
      'Multiply the two units digits. Write it as two digits for the back part.',
      'Join the front and back parts.'
    ],
    why: ['(10t + u)(10t + 10 \u2212 u) expands to 100t\u00b2 + 100t \u2212 ... which collapses to 100t(t + 1) + u(10 \u2212 u). The first piece is the front part, the second is the back part.'],
    mistakes: ['Using the shortcut when units do not add to 10.', 'Forgetting to write a single-digit back part with a leading zero.'],
    fields: ['First number', 'Second number'], ranges: [[11, 99], [11, 99]],
    valid: function (i) {
      return (Math.floor(i[0] / 10) === Math.floor(i[1] / 10) && (i[0] % 10) + (i[1] % 10) === 10) ? '' : 'The tens digits must match and the units digits must add up to 10, like 34 and 36.';
    },
    gen: function (r) { var t = r.int(1, 9), u = r.int(1, 9); return [10 * t + u, 10 * t + 10 - u]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 ' + i[1] + '.'; },
    expect: function (i) { return A(i[0] * i[1]); },
    solve: function (i) {
      var t = Math.floor(i[0] / 10), u = i[0] % 10, v = i[1] % 10, front = t * (t + 1), back = u * v;
      return {
        steps: [
          'Both numbers have tens digit ' + t + ', and the units ' + u + ' + ' + v + ' = 10, so the shortcut applies.',
          'Front part: ' + t + ' \u00d7 ' + (t + 1) + ' = ' + front + '.',
          'Back part: ' + u + ' \u00d7 ' + v + ' = ' + back + ', written as two digits: ' + pad2(back) + '.',
          'Join them: ' + front + pad2(back) + ', so ' + i[0] + ' \u00d7 ' + i[1] + ' = ' + (i[0] * i[1]) + '.'
        ],
        ans: A(i[0] * i[1])
      };
    }
  });

  add({
    id: 'difference-of-squares', cat: 'mul', level: 2, type: 'number',
    title: 'Equal distance from a middle number',
    tag: 'Square the middle, subtract the square of the distance.',
    formula: '(m\u2212d)(m+d) = m\u00b2 \u2212 d\u00b2',
    use: 'Products like 47 \u00d7 53 or 28 \u00d7 32 become two easy squares.',
    rule: [
      'Find the middle number m halfway between the two numbers.',
      'Find the distance d from m to either number.',
      'Compute m\u00b2 and d\u00b2.',
      'Subtract: m\u00b2 \u2212 d\u00b2.'
    ],
    why: ['(m \u2212 d)(m + d) = m\u00b2 + md \u2212 md \u2212 d\u00b2 = m\u00b2 \u2212 d\u00b2. The cross terms cancel.'],
    mistakes: ['Choosing a middle number that is not exactly halfway.', 'Adding d\u00b2 instead of subtracting it.'],
    fields: ['Smaller number', 'Larger number'], ranges: [[2, 999], [2, 999]],
    valid: function (i) { return ((i[0] + i[1]) % 2 === 0 && i[0] < i[1]) ? '' : 'Pick two different numbers whose sum is even, such as 47 and 53.'; },
    gen: function (r) { var m = r.pick([15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95]), d = r.int(1, 9); return [m - d, m + d]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 ' + i[1] + '.'; },
    expect: function (i) { return A(i[0] * i[1]); },
    solve: function (i) {
      var a = i[0], b = i[1], m = (a + b) / 2, d = (b - a) / 2;
      return {
        steps: [
          'The middle number is (' + a + ' + ' + b + ') \u00f7 2 = ' + m + ', and each number is ' + d + ' away from it.',
          'Square the middle: ' + m + '\u00b2 = ' + (m * m) + '.',
          'Square the distance: ' + d + '\u00b2 = ' + (d * d) + '.',
          'Subtract: ' + (m * m) + ' \u2212 ' + (d * d) + ' = ' + (a * b) + '.'
        ],
        ans: A(a * b)
      };
    }
  });

  add({
    id: 'double-and-halve', cat: 'mul', level: 2, type: 'number',
    title: 'Double and halve',
    tag: 'Halve one number, double the other, repeat.',
    formula: 'a \u00d7 b = (a \u00f7 2) \u00d7 (2b)',
    use: 'Turning awkward products like 16 \u00d7 35 into round ones such as 1 \u00d7 560.',
    rule: [
      'Pick an even number.',
      'Halve it and double the other number. The product does not change.',
      'Repeat until the halved number is odd or small enough to multiply easily.'
    ],
    why: ['a \u00d7 b = (a/2) \u00d7 (2 \u00d7 b) because the 2 you take out of a goes into b. Repeating this keeps the product the same but makes one factor smaller.'],
    mistakes: ['Halving both numbers.', 'Doubling an odd partner and halving an odd number (halve only even numbers).'],
    fields: ['Even number', 'Other number'], ranges: [[2, 999], [2, 999]],
    valid: function (i) { return i[0] % 2 === 0 ? '' : 'The first number must be even.'; },
    gen: function (r) { return [r.pick([12, 14, 16, 18, 24, 28, 32, 36, 44, 48, 52, 64]), r.int(13, 49)]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 ' + i[1] + '.'; },
    expect: function (i) { return A(i[0] * i[1]); },
    solve: function (i) {
      var a = i[0], b = i[1], chain = [a + ' \u00d7 ' + b], guard = 0;
      while (a % 2 === 0 && a > 2 && guard < 10) { a = a / 2; b = b * 2; chain.push(a + ' \u00d7 ' + b); guard++; }
      return {
        steps: [
          'Halve the first number and double the second. The product stays the same each time.',
          'Chain: ' + chain.join('  \u2192  ') + '.',
          'Now multiply the last pair: ' + a + ' \u00d7 ' + b + ' = ' + (a * b) + '.',
          'So ' + i[0] + ' \u00d7 ' + i[1] + ' = ' + (i[0] * i[1]) + '.'
        ],
        ans: A(i[0] * i[1])
      };
    }
  });

  add({
    id: 'round-and-adjust', cat: 'mul', level: 1, type: 'number',
    title: 'Round and adjust',
    tag: 'Multiply by the round number, then fix the difference.',
    formula: 'a \u00d7 b = a \u00d7 r \u00b1 a \u00d7 (difference)',
    use: 'Shopping totals such as 7 items at 68 rupees: think 7 \u00d7 70 and take off 7 \u00d7 2.',
    rule: [
      'Round the bigger factor to the nearest ten.',
      'Multiply by the rounded number.',
      'Multiply the single digit by the small difference.',
      'Add or subtract that correction.'
    ],
    why: ['b = r \u2212 c (or r + c). So a \u00d7 b = a \u00d7 r \u2212 a \u00d7 c. Multiplying by a round number is easy; the correction is a small times table.'],
    mistakes: ['Adding the correction when the number was rounded up (it must be subtracted).'],
    fields: ['Single digit', 'Two-digit number'], ranges: [[2, 9], [11, 99]],
    valid: function (i) { return i[1] % 10 === 0 ? 'Choose a number that does not end in 0.' : ''; },
    gen: function (r) { var b = r.int(11, 98); while (b % 10 === 0 || b % 10 === 5) { b = r.int(11, 98); } return [r.int(3, 9), b]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 ' + i[1] + '.'; },
    expect: function (i) { return A(i[0] * i[1]); },
    solve: function (i) {
      var a = i[0], b = i[1], rr = Math.round(b / 10) * 10, diff = rr - b, base = a * rr, corr = a * Math.abs(diff);
      return {
        steps: [
          'The nearest ten to ' + b + ' is ' + rr + ' (a difference of ' + Math.abs(diff) + ').',
          a + ' \u00d7 ' + rr + ' = ' + base + '.',
          'Correction: ' + a + ' \u00d7 ' + Math.abs(diff) + ' = ' + corr + '.',
          diff > 0 ? 'We rounded up, so subtract: ' + base + ' \u2212 ' + corr + ' = ' + (a * b) + '.' : 'We rounded down, so add: ' + base + ' + ' + corr + ' = ' + (a * b) + '.'
        ],
        ans: A(a * b)
      };
    }
  });

  add({
    id: 'cross-multiply', cat: 'mul', level: 3, type: 'number',
    title: 'Vertically and crosswise',
    tag: 'Any two-digit product in three small steps.',
    formula: '(10p+q)(10r+s) = pr | (ps+qr) | qs',
    use: 'Mental products of any two two-digit numbers, useful in exams.',
    rule: [
      'Split each number into tens and units: 10p+q and 10r+s.',
      'Multiply the tens digits: p \u00d7 r (the hundreds block).',
      'Cross-multiply and add: p \u00d7 s + q \u00d7 r (the tens block).',
      'Multiply the units digits: q \u00d7 s.',
      'Combine: (p\u00d7r) \u00d7 100 + (cross sum) \u00d7 10 + (q\u00d7s).'
    ],
    why: ['(10p + q)(10r + s) = 100pr + 10(ps + qr) + qs. The method just reads the three groups from left to right.'],
    mistakes: ['Forgetting to carry when the cross sum or units product exceeds 9.', 'Mixing up which digits to cross.'],
    fields: ['First number', 'Second number'], ranges: [[10, 99], [10, 99]],
    gen: function (r) { return [r.int(12, 98), r.int(12, 98)]; },
    q: function (i) { return 'Multiply ' + i[0] + ' \u00d7 ' + i[1] + '.'; },
    expect: function (i) { return A(i[0] * i[1]); },
    solve: function (i) {
      var p = Math.floor(i[0] / 10), q = i[0] % 10, rr = Math.floor(i[1] / 10), s = i[1] % 10;
      var left = p * rr, mid = p * s + q * rr, right = q * s;
      return {
        steps: [
          'Split: ' + i[0] + ' = ' + p + ' tens + ' + q + ' units; ' + i[1] + ' = ' + rr + ' tens + ' + s + ' units.',
          'Left (tens \u00d7 tens): ' + p + ' \u00d7 ' + rr + ' = ' + left + '.',
          'Middle (cross): ' + p + ' \u00d7 ' + s + ' + ' + q + ' \u00d7 ' + rr + ' = ' + (p * s) + ' + ' + (q * rr) + ' = ' + mid + '.',
          'Right (units \u00d7 units): ' + q + ' \u00d7 ' + s + ' = ' + right + '.',
          'Combine with place values: ' + left + ' \u00d7 100 + ' + mid + ' \u00d7 10 + ' + right + ' = ' + (left * 100) + ' + ' + (mid * 10) + ' + ' + right + ' = ' + (i[0] * i[1]) + '.'
        ],
        ans: A(i[0] * i[1])
      };
    }
  });

  /* ===== Squares and algebra ===== */
  add({
    id: 'square-ending-5', cat: 'sq', level: 1, type: 'number',
    title: 'Squares of numbers ending in 5',
    tag: 'Tens digit times one more, then write 25.',
    formula: '(10t+5)\u00b2 = t(t+1) | 25',
    use: 'Areas of square plots with a side such as 35 or 65 metres.',
    rule: ['Take the digits before the final 5. Call that number t.', 'Multiply t by (t + 1).', 'Write 25 after it.'],
    why: ['(10t + 5)\u00b2 = 100t\u00b2 + 100t + 25 = 100t(t + 1) + 25. The 100 shifts t(t + 1) two places left, leaving room for 25.'],
    mistakes: ['Multiplying t by t instead of t \u00d7 (t + 1).', 'Using the rule on numbers that do not end in 5.'],
    fields: ['Number ending in 5'], ranges: [[5, 995]],
    valid: function (i) { return i[0] % 10 === 5 ? '' : 'The number must end in 5, like 35 or 125.'; },
    gen: function (r) { return [10 * r.int(1, 99) + 5]; },
    q: function (i) { return 'Find ' + i[0] + '\u00b2.'; },
    expect: function (i) { return A(i[0] * i[0]); },
    solve: function (i) {
      var n = i[0], t = (n - 5) / 10, front = t * (t + 1);
      return {
        steps: [
          n + ' ends in 5. Drop the 5 to get t = ' + t + '.',
          'Multiply t by the next number: ' + t + ' \u00d7 ' + (t + 1) + ' = ' + front + '.',
          'Write 25 after it: ' + front + '25.',
          'So ' + n + '\u00b2 = ' + (n * n) + '.'
        ],
        ans: A(n * n)
      };
    }
  });

  add({
    id: 'square-near-50', cat: 'sq', level: 2, type: 'number',
    title: 'Squares of numbers near 50',
    tag: 'Add the distance to 25, then append its square.',
    formula: '(50+d)\u00b2 = (25+d) \u00d7 100 + d\u00b2',
    use: 'Quick squares from 41 to 59 for area and speed estimates.',
    rule: ['Find d = n \u2212 50 (negative below 50).', 'Add d to 25. That is the hundreds part.', 'Square d for the last part.', 'Combine: (25 + d) \u00d7 100 + d\u00b2.'],
    why: ['(50 + d)\u00b2 = 2500 + 100d + d\u00b2 = (25 + d) \u00d7 100 + d\u00b2.'],
    mistakes: ['Subtracting d when n is above 50, or adding when it is below.'],
    fields: ['Number'], ranges: [[40, 60]],
    valid: function (i) { return i[0] === 50 ? 'Pick a number other than 50.' : ''; },
    gen: function (r) { var n = r.int(41, 59); while (n === 50) { n = r.int(41, 59); } return [n]; },
    q: function (i) { return 'Find ' + i[0] + '\u00b2.'; },
    expect: function (i) { return A(i[0] * i[0]); },
    solve: function (i) {
      var n = i[0], d = n - 50, head = 25 + d;
      return {
        steps: [
          'Distance from 50: d = ' + n + ' \u2212 50 = ' + fmt(d) + '.',
          'Hundreds part: 25 + (' + fmt(d) + ') = ' + head + '.',
          'Last part: d\u00b2 = ' + (d * d) + '.',
          'Combine: ' + head + ' \u00d7 100 + ' + (d * d) + ' = ' + (n * n) + '.'
        ],
        ans: A(n * n)
      };
    }
  });

  add({
    id: 'square-by-difference', cat: 'sq', level: 2, type: 'number',
    title: 'Squares by moving to a multiple of 10',
    tag: 'Shift down and up by the same amount, then add back.',
    formula: 'n\u00b2 = (n\u2212d)(n+d) + d\u00b2',
    use: 'Squaring any two-digit number without a calculator.',
    rule: [
      'Pick d so that n \u2212 d or n + d is a multiple of 10.',
      'Multiply (n \u2212 d) by (n + d). One factor is a multiple of 10, so this is easy.',
      'Add d\u00b2.'
    ],
    why: ['(n \u2212 d)(n + d) = n\u00b2 \u2212 d\u00b2, so n\u00b2 = (n \u2212 d)(n + d) + d\u00b2.'],
    mistakes: ['Subtracting d\u00b2 instead of adding it back.'],
    fields: ['Number'], ranges: [[11, 999]],
    valid: function (i) { return i[0] % 10 === 0 ? 'Choose a number that does not end in 0.' : ''; },
    gen: function (r) { var n = r.int(13, 197); while (n % 10 === 0) { n = r.int(13, 197); } return [n]; },
    q: function (i) { return 'Find ' + i[0] + '\u00b2.'; },
    expect: function (i) { return A(i[0] * i[0]); },
    solve: function (i) {
      var n = i[0], u = n % 10, d = u <= 5 ? u : 10 - u, lo = n - d, hi = n + d, prod = lo * hi;
      return {
        steps: [
          'The nearest multiple of 10 to ' + n + ' is ' + (u <= 5 ? lo : hi) + ', so use d = ' + d + '.',
          'Compute (' + n + ' \u2212 ' + d + ')(' + n + ' + ' + d + ') = ' + lo + ' \u00d7 ' + hi + ' = ' + prod + '.',
          'Add back d\u00b2: ' + d + '\u00b2 = ' + (d * d) + '.',
          prod + ' + ' + (d * d) + ' = ' + (n * n) + ', so ' + n + '\u00b2 = ' + (n * n) + '.'
        ],
        ans: A(n * n)
      };
    }
  });

  add({
    id: 'expand-square', cat: 'sq', level: 2, type: 'number',
    title: 'Expanding (a \u00b1 b)\u00b2',
    tag: 'Square the round number, add or subtract twice the product, add the small square.',
    formula: '(a\u00b1b)\u00b2 = a\u00b2 \u00b1 2ab + b\u00b2',
    use: 'Squares near round numbers such as 103\u00b2, 97\u00b2, or 52\u00b2.',
    rule: ['Write the number as a round number a plus or minus a small number b.', 'Compute a\u00b2.', 'Compute 2ab and add it (or subtract it for a minus).', 'Add b\u00b2.'],
    why: ['(a + b)(a + b) = a\u00b2 + ab + ab + b\u00b2. With a minus sign, the middle term becomes negative.'],
    mistakes: ['Skipping the middle term 2ab.', 'Using ab instead of 2ab.'],
    fields: ['Round number a', 'Small number b', 'Sign (1 for plus, \u22121 for minus)'], ranges: [[10, 500], [1, 9], [-1, 1]],
    valid: function (i) { return (i[2] === 1 || i[2] === -1) ? '' : 'The sign must be 1 or \u22121.'; },
    gen: function (r) { return [r.pick([20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300]), r.int(1, 9), r.chance(0.5) ? 1 : -1]; },
    q: function (i) { return 'Find (' + i[0] + (i[2] === 1 ? ' + ' : ' \u2212 ') + i[1] + ')\u00b2 = ' + (i[0] + i[2] * i[1]) + '\u00b2.'; },
    expect: function (i) { var n = i[0] + i[2] * i[1]; return A(n * n); },
    solve: function (i) {
      var a = i[0], b = i[1], s = i[2], n = a + s * b, mid = 2 * a * b;
      return {
        steps: [
          'Write ' + n + ' as ' + a + (s === 1 ? ' + ' : ' \u2212 ') + b + '.',
          'a\u00b2 = ' + a + '\u00b2 = ' + (a * a) + '.',
          'Middle term: 2ab = 2 \u00d7 ' + a + ' \u00d7 ' + b + ' = ' + mid + (s === 1 ? ' (added).' : ' (subtracted).'),
          'b\u00b2 = ' + (b * b) + '.',
          'Total: ' + (a * a) + (s === 1 ? ' + ' : ' \u2212 ') + mid + ' + ' + (b * b) + ' = ' + (n * n) + '.'
        ],
        ans: A(n * n)
      };
    }
  });

  add({
    id: 'perfect-square-root', cat: 'sq', level: 2, type: 'number',
    title: 'Square roots of perfect squares',
    tag: 'The last digit and the leading digits give the root.',
    formula: 'last digit \u2192 units choices; leading part \u2192 tens digit',
    use: 'Finding the side of a square from its area (for example 1521 sq m).',
    rule: [
      'Look at the last digit of the square: it limits the units digit of the root.',
      'Drop the last two digits. The largest square at or below what remains gives the tens digit.',
      'If two units digits are possible, compare with t(t+1) \u00d7 100 + 25 to pick the right one.'
    ],
    why: ['A number ending in 1 or 9 can only come from a root ending in 1 or 9 and so on. The tens digit comes from the size of the number, and the midpoint (10t+5)\u00b2 = t(t+1)\u00d7100 + 25 decides between two candidates.'],
    mistakes: ['Picking the units digit without checking the midpoint.', 'Using the method on numbers that are not perfect squares.'],
    fields: ['Perfect square'], ranges: [[100, 9999]],
    valid: function (i) { var s = Math.round(Math.sqrt(i[0])); return (s * s === i[0] && s >= 10 && s <= 99) ? '' : 'Enter a perfect square between 100 and 9801, like 1521.'; },
    gen: function (r) { var m = r.int(11, 99); return [m * m]; },
    q: function (i) { return 'Find the square root of ' + i[0] + '.'; },
    expect: function (i) { return A(Math.round(Math.sqrt(i[0]))); },
    solve: function (i) {
      var n = i[0], h = Math.floor(n / 100), t = Math.floor(Math.sqrt(h)), ld = n % 10;
      var map = { 0: [0], 1: [1, 9], 4: [2, 8], 5: [5], 6: [4, 6], 9: [3, 7] }, c = map[ld], u, steps = [];
      steps.push(n + ' ends in ' + ld + ', so the root ends in ' + c.join(' or ') + '.');
      steps.push('Drop the last two digits: ' + h + '. The largest square not above ' + h + ' is ' + (t * t) + ', so the tens digit is ' + t + '.');
      if (c.length === 1) { u = c[0]; steps.push('Only one units digit is possible: ' + u + '.'); }
      else {
        var mid = t * (t + 1) * 100 + 25;
        u = n > mid ? c[1] : c[0];
        steps.push('Midpoint check: ' + t + ' \u00d7 ' + (t + 1) + ' \u00d7 100 + 25 = ' + mid + '. ' + n + (n > mid ? ' is above it, so take the larger digit ' : ' is below it, so take the smaller digit ') + u + '.');
      }
      steps.push('The root is ' + (10 * t + u) + '.');
      return { steps: steps, ans: A(10 * t + u) };
    }
  });

  add({
    id: 'factor-quadratic', cat: 'sq', level: 3, type: 'text',
    title: 'Factor x\u00b2 + Bx + C by sum and product',
    tag: 'Find two numbers that multiply to C and add to B.',
    formula: 'x\u00b2 + Bx + C = (x+p)(x+q), p+q=B, pq=C',
    use: 'Solving quadratic equations quickly in exams and in physics problems.',
    rule: [
      'List factor pairs of C.',
      'Pick the pair that adds to B. Call them p and q.',
      'Write (x + p)(x + q). The roots are \u2212p and \u2212q.'
    ],
    why: ['(x + p)(x + q) = x\u00b2 + (p + q)x + pq. Matching coefficients gives p + q = B and pq = C.'],
    mistakes: ['Choosing a pair with the right product but the wrong sum.', 'Forgetting that the roots are the negatives of p and q.'],
    fields: ['B (coefficient of x)', 'C (constant)'], ranges: [[-40, 40], [-100, 100]],
    valid: function (i) { return findRoots(i[0], i[1]) ? '' : 'This quadratic does not have two whole-number roots. Try x\u00b2 + 7x + 12.'; },
    gen: function (r) {
      var p = r.int(-9, 9), q = r.int(-9, 9);
      while (p === 0) { p = r.int(-9, 9); }
      while (q === 0) { q = r.int(-9, 9); }
      return [(p + q === 0) ? 0 : -(p + q), p * q];
    },
    q: function (i) { return 'Find the roots of x\u00b2 ' + signed(i[0]) + 'x ' + signed(i[1]) + ' = 0 (smaller root first, separated by a comma).'; },
    expect: function (i) { var rt = findRoots(i[0], i[1]); return rt[0] + ', ' + rt[1]; },
    solve: function (i) {
      var B = i[0], C = i[1], rt = findRoots(B, C), pairs = [], u, lim = Math.abs(C);
      for (u = -lim; u <= lim; u++) { if (u !== 0 && C % u === 0 && u <= C / u) { pairs.push('(' + fmt(u) + ', ' + fmt(C / u) + ') sum ' + fmt(u + C / u)); } }
      return {
        steps: [
          'For (x \u2212 r\u2081)(x \u2212 r\u2082) the roots add to \u2212B = ' + fmt(-B) + ' and multiply to C = ' + fmt(C) + '.',
          'Factor pairs of ' + fmt(C) + ': ' + pairs.join('; ') + '.',
          'The pair that adds to ' + fmt(-B) + ' is ' + fmt(rt[0]) + ' and ' + fmt(rt[1]) + '.',
          'So x\u00b2 ' + signed(B) + 'x ' + signed(C) + ' = (x ' + signed(-rt[0]) + ')(x ' + signed(-rt[1]) + '), and the roots are ' + fmt(rt[0]) + ' and ' + fmt(rt[1]) + '.'
        ],
        ans: rt[0] + ', ' + rt[1]
      };
    }
  });

  /* ===== Series and sums ===== */
  add({
    id: 'sum-natural', cat: 'series', level: 1, type: 'number',
    title: 'Sum of the first n numbers',
    tag: 'Pair the ends: n(n+1) divided by 2.',
    formula: '1 + 2 + \u2026 + n = n(n+1)/2',
    use: 'Totals of savings that grow by one each day, or counting handshakes.',
    rule: ['Multiply n by (n + 1).', 'Halve the result.'],
    why: ['Write the list forwards and backwards. Every column adds to n + 1 and there are n columns, giving n(n + 1). That counts the sum twice, so halve it.'],
    mistakes: ['Forgetting to halve.', 'Using n instead of n + 1.'],
    fields: ['n'], ranges: [[1, 100000]],
    gen: function (r) { return [r.int(10, 400)]; },
    q: function (i) { return 'Add 1 + 2 + 3 + \u2026 + ' + i[0] + '.'; },
    expect: function (i) { return A(i[0] * (i[0] + 1) / 2); },
    solve: function (i) {
      var n = i[0];
      return {
        steps: [
          'Use n(n + 1)/2 with n = ' + n + '.',
          n + ' \u00d7 ' + (n + 1) + ' = ' + (n * (n + 1)) + '.',
          'Halve it: ' + (n * (n + 1)) + ' \u00f7 2 = ' + (n * (n + 1) / 2) + '.'
        ],
        ans: A(n * (n + 1) / 2)
      };
    }
  });

  add({
    id: 'sum-odds', cat: 'series', level: 1, type: 'number',
    title: 'Sum of the first n odd numbers',
    tag: 'It always equals n squared.',
    formula: '1 + 3 + 5 + \u2026 + (2n\u22121) = n\u00b2',
    use: 'Checking tiling patterns and square arrangements.',
    rule: ['Count how many odd numbers there are. Call it n.', 'Square n.'],
    why: ['Each new odd number 2k \u2212 1 adds an L-shaped border to a k \u00d7 k square, turning (k \u2212 1)\u00b2 into k\u00b2.'],
    mistakes: ['Using the last odd number instead of the count of numbers.'],
    fields: ['n (how many odd numbers)'], ranges: [[1, 10000]],
    gen: function (r) { return [r.int(5, 300)]; },
    q: function (i) { return 'Find the sum of the first ' + i[0] + ' odd numbers.'; },
    expect: function (i) { return A(i[0] * i[0]); },
    solve: function (i) {
      var n = i[0];
      return {
        steps: [
          'There are n = ' + n + ' odd numbers: 1, 3, 5, \u2026, ' + (2 * n - 1) + '.',
          'The sum is n\u00b2 = ' + n + ' \u00d7 ' + n + ' = ' + (n * n) + '.'
        ],
        ans: A(n * n)
      };
    }
  });

  add({
    id: 'sum-squares', cat: 'series', level: 3, type: 'number',
    title: 'Sum of the first n squares',
    tag: 'n(n+1)(2n+1) divided by 6.',
    formula: '1\u00b2 + 2\u00b2 + \u2026 + n\u00b2 = n(n+1)(2n+1)/6',
    use: 'Statistics (variance sums) and physics (moments of inertia).',
    rule: ['Compute n(n + 1).', 'Multiply by (2n + 1).', 'Divide by 6.'],
    why: ['It follows from telescoping the identity (k + 1)\u00b3 \u2212 k\u00b3 = 3k\u00b2 + 3k + 1 over k = 1 to n.'],
    mistakes: ['Dividing by 3 or 2 instead of 6.', 'Using 2n \u2212 1 instead of 2n + 1.'],
    fields: ['n'], ranges: [[1, 5000]],
    gen: function (r) { return [r.int(3, 150)]; },
    q: function (i) { return 'Find 1\u00b2 + 2\u00b2 + \u2026 + ' + i[0] + '\u00b2.'; },
    expect: function (i) { var n = i[0]; return A(n * (n + 1) * (2 * n + 1) / 6); },
    solve: function (i) {
      var n = i[0], a = n * (n + 1), b = a * (2 * n + 1);
      return {
        steps: [
          'n(n + 1) = ' + n + ' \u00d7 ' + (n + 1) + ' = ' + a + '.',
          '2n + 1 = ' + (2 * n + 1) + ', so ' + a + ' \u00d7 ' + (2 * n + 1) + ' = ' + b + '.',
          'Divide by 6: ' + b + ' \u00f7 6 = ' + (b / 6) + '.'
        ],
        ans: A(b / 6)
      };
    }
  });

  add({
    id: 'sum-cubes', cat: 'series', level: 2, type: 'number',
    title: 'Sum of the first n cubes',
    tag: 'It equals the square of the sum of 1 to n.',
    formula: '1\u00b3 + 2\u00b3 + \u2026 + n\u00b3 = [n(n+1)/2]\u00b2',
    use: 'Neat checks in number puzzles and exam series questions.',
    rule: ['Find n(n + 1)/2, the sum of 1 to n.', 'Square it.'],
    why: ['Nicomachus\u2019s theorem: adding the next cube always increases the square of the triangular number to the next square.'],
    mistakes: ['Squaring n(n + 1) without halving first.'],
    fields: ['n'], ranges: [[1, 500]],
    gen: function (r) { return [r.int(3, 100)]; },
    q: function (i) { return 'Find 1\u00b3 + 2\u00b3 + \u2026 + ' + i[0] + '\u00b3.'; },
    expect: function (i) { var t = i[0] * (i[0] + 1) / 2; return A(t * t); },
    solve: function (i) {
      var n = i[0], t = n * (n + 1) / 2;
      return {
        steps: [
          'Sum of 1 to ' + n + ' is ' + n + ' \u00d7 ' + (n + 1) + ' \u00f7 2 = ' + t + '.',
          'Square it: ' + t + '\u00b2 = ' + (t * t) + '.'
        ],
        ans: A(t * t)
      };
    }
  });

  add({
    id: 'arithmetic-progression', cat: 'series', level: 2, type: 'number',
    title: 'Sum of an arithmetic progression',
    tag: 'Average of the first and last term, times the count.',
    formula: 'S = n(a + l)/2, l = a + (n\u22121)d',
    use: 'Instalments that rise by a fixed amount, seating rows, and stacked items.',
    rule: ['Find the last term l = a + (n \u2212 1)d.', 'Add the first and last terms.', 'Multiply by n and halve.'],
    why: ['Pair the first term with the last, the second with the second-last, and so on. Each pair adds to a + l and there are n/2 pairs.'],
    mistakes: ['Using n \u00d7 d instead of (n \u2212 1) \u00d7 d for the last term.'],
    fields: ['First term a', 'Common difference d', 'Number of terms n'], ranges: [[1, 500], [1, 100], [2, 500]],
    gen: function (r) { return [r.int(1, 25), r.int(1, 9), r.int(5, 60)]; },
    q: function (i) { return 'An arithmetic progression starts at ' + i[0] + ', increases by ' + i[1] + ' each time and has ' + i[2] + ' terms. Find the sum.'; },
    expect: function (i) { var l = i[0] + (i[2] - 1) * i[1]; return A(i[2] * (i[0] + l) / 2); },
    solve: function (i) {
      var a = i[0], d = i[1], n = i[2], l = a + (n - 1) * d, s = n * (a + l) / 2;
      return {
        steps: [
          'Last term: l = ' + a + ' + (' + n + ' \u2212 1) \u00d7 ' + d + ' = ' + a + ' + ' + ((n - 1) * d) + ' = ' + l + '.',
          'First plus last: ' + a + ' + ' + l + ' = ' + (a + l) + '.',
          'Multiply by n and halve: ' + n + ' \u00d7 ' + (a + l) + ' \u00f7 2 = ' + s + '.'
        ],
        ans: A(s)
      };
    }
  });

  /* ===== Percentages and money ===== */
  add({
    id: 'percent-swap', cat: 'pct', level: 1, type: 'number',
    title: 'Swap the percentage',
    tag: 'x% of y equals y% of x.',
    formula: 'x% of y = y% of x',
    use: 'Working out tips and shares: 8% of 50 is the same as 50% of 8.',
    rule: ['Swap the two numbers.', 'Choose whichever order is easier to calculate.', 'Use 50% = half, 25% = quarter, 20% = fifth, 10% = tenth.'],
    why: ['x% of y = (x \u00d7 y)/100. Multiplication does not care about order, so y% of x gives the same value.'],
    mistakes: ['Swapping when a decimal or a fraction is involved and forgetting to convert.'],
    fields: ['Percentage x', 'Number y (50, 25, 20 or 10 gives the easiest swap)'], ranges: [[1, 1000], [1, 1000]],
    gen: function (r) { return [r.int(2, 48), r.pick([50, 25, 20, 10])]; },
    q: function (i) { return 'Find ' + i[0] + '% of ' + i[1] + '.'; },
    expect: function (i) { return A(i[0] * i[1] / 100); },
    solve: function (i) {
      var x = i[0], y = i[1], how = { 50: 'half', 25: 'a quarter', 20: 'a fifth', 10: 'a tenth' }[y];
      return {
        steps: [
          x + '% of ' + y + ' equals ' + y + '% of ' + x + '.',
          how ? y + '% means ' + how + ', so take ' + how + ' of ' + x + '.' : 'Compute ' + y + '% of ' + x + ' directly.',
          'The result is ' + fmt(x * y / 100) + '.'
        ],
        ans: A(x * y / 100)
      };
    }
  });

  add({
    id: 'percent-building-blocks', cat: 'pct', level: 1, type: 'number',
    title: 'Percentages from 10% and 5%',
    tag: 'Build 15%, 35% or 85% from tenths and halves of tenths.',
    formula: '(10a + 5)% of y = a \u00d7 (10% of y) + (5% of y)',
    use: 'Restaurant tips and service charges.',
    rule: ['Find 10% of the amount by moving the decimal point.', 'Halve that to get 5%.', 'Add the right number of 10% blocks plus one 5% block.'],
    why: ['15% = 10% + 5%, 35% = 3 \u00d7 10% + 5%, and so on. Each block is a simple halving or shifting step.'],
    mistakes: ['Halving the whole amount instead of the 10% amount.'],
    fields: ['Percentage (ending in 5)', 'Amount'], ranges: [[5, 95], [20, 100000]],
    valid: function (i) { return i[0] % 10 === 5 ? '' : 'The percentage must end in 5, like 15 or 35.'; },
    gen: function (r) { return [10 * r.int(0, 9) + 5, 20 * r.int(2, 60)]; },
    q: function (i) { return 'Find ' + i[0] + '% of ' + i[1] + '.'; },
    expect: function (i) { return A(i[0] * i[1] / 100); },
    solve: function (i) {
      var x = i[0], y = i[1], a = (x - 5) / 10, ten = y / 10, five = ten / 2;
      return {
        steps: [
          '10% of ' + y + ' = ' + fmt(ten) + '.',
          '5% of ' + y + ' is half of that: ' + fmt(five) + '.',
          x + '% = ' + a + ' \u00d7 10% + 5%, so ' + a + ' \u00d7 ' + fmt(ten) + ' + ' + fmt(five) + ' = ' + fmt(a * ten) + ' + ' + fmt(five) + '.',
          'Total: ' + fmt(a * ten + five) + '.'
        ],
        ans: A(x * y / 100)
      };
    }
  });

  add({
    id: 'discount-price', cat: 'pct', level: 1, type: 'number',
    title: 'Price after a discount',
    tag: 'Take off the discount in easy pieces.',
    formula: 'price after d% off = price \u2212 d% of price',
    use: 'Sale tags: what you actually pay at 15%, 25% or 30% off.',
    rule: ['Find 10% of the price.', 'Build the discount from 10% and 5% blocks.', 'Subtract the discount from the price.'],
    why: ['A d% discount removes d/100 of the price, so you pay (100 \u2212 d)% of it.'],
    mistakes: ['Reporting the discount amount instead of the price after the discount.'],
    fields: ['Original price', 'Discount percentage'], ranges: [[20, 100000], [1, 90]],
    gen: function (r) { return [20 * r.int(5, 100), r.pick([10, 15, 20, 25, 30, 40, 50])]; },
    q: function (i) { return 'A item costs ' + i[0] + '. What is the price after a ' + i[1] + '% discount?'; },
    expect: function (i) { return A(i[0] - i[0] * i[1] / 100); },
    solve: function (i) {
      var p = i[0], d = i[1], off = p * d / 100;
      return {
        steps: [
          '10% of ' + p + ' = ' + fmt(p / 10) + '.',
          d + '% of ' + p + ' = ' + fmt(off) + ' (built from 10% and 5% blocks, or halves and quarters).',
          'Price after discount: ' + p + ' \u2212 ' + fmt(off) + ' = ' + fmt(p - off) + '.'
        ],
        ans: A(p - off)
      };
    }
  });

  add({
    id: 'successive-percentages', cat: 'pct', level: 2, type: 'number',
    title: 'Successive percentage changes',
    tag: 'Add the two changes, then add their product over 100.',
    formula: 'net % = a + b + ab/100',
    use: 'A price rises 20% then falls 10%: the net change is not 10%.',
    rule: ['Write each change as a signed percentage (a rise is +, a fall is \u2212).', 'Add them: a + b.', 'Compute ab/100 and add it.'],
    why: ['(1 + a/100)(1 + b/100) = 1 + a/100 + b/100 + ab/10000. Multiply by 100 and subtract 100 for the net percentage.'],
    mistakes: ['Ignoring the ab/100 term.', 'Treating a fall as a plus.'],
    fields: ['First change % (negative for a fall)', 'Second change % (negative for a fall)'], ranges: [[-90, 200], [-90, 200]],
    gen: function (r) { var L = [-50, -40, -30, -20, -10, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]; return [r.pick(L), r.pick(L)]; },
    q: function (i) { return 'A value changes by ' + signedPct(i[0]) + ' and then by ' + signedPct(i[1]) + '. What is the net percentage change?'; },
    expect: function (i) { return A(i[0] + i[1] + i[0] * i[1] / 100); },
    solve: function (i) {
      var a = i[0], b = i[1], p = a * b / 100;
      return {
        steps: [
          'Add the two changes: ' + fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(a + b) + '.',
          'Product over 100: (' + fmt(a) + ' \u00d7 ' + fmt(b) + ') \u00f7 100 = ' + fmt(p) + '.',
          'Net change: ' + fmt(a + b) + ' + (' + fmt(p) + ') = ' + fmt(a + b + p) + '%.'
        ],
        ans: A(a + b + p)
      };
    }
  });

  add({
    id: 'rule-of-72', cat: 'pct', level: 1, type: 'number',
    title: 'The rule of 72',
    tag: 'Years to double your money is about 72 divided by the rate.',
    formula: 'years to double \u2248 72 \u00f7 r',
    use: 'Estimating how long a deposit takes to double at a yearly interest rate r%.',
    rule: ['Take the yearly interest rate r.', 'Divide 72 by r.', 'Round to the nearest whole year.'],
    why: ['With compound interest the doubling time is ln 2 / ln(1 + r/100). For common rates this is very close to 72 divided by r, and 72 has many small divisors, which keeps the mental division easy.'],
    mistakes: ['Using it for very high rates, where it becomes less accurate.', 'Forgetting it is an estimate.'],
    fields: ['Yearly rate r (%)'], ranges: [[1, 40]],
    valid: function (i) { return Math.abs(72 / i[0] % 1 - 0.5) < 1e-9 ? 'Pick a rate that does not give an exact half, such as 6 or 9.' : ''; },
    gen: function (r) { var v = r.int(2, 36); while (v === 16) { v = r.int(2, 36); } return [v]; },
    q: function (i) { return 'At ' + i[0] + '% yearly compound interest, about how many years does a deposit take to double? (Round to the nearest whole number.)'; },
    expect: function (i) { return A(Math.round(72 / i[0])); },
    solve: function (i) {
      var r0 = i[0], raw = 72 / r0;
      return {
        steps: [
          'Divide 72 by the rate: 72 \u00f7 ' + r0 + ' = ' + fmt(raw) + '.',
          'Round to the nearest whole year: ' + Math.round(raw) + ' years.'
        ],
        ans: A(Math.round(raw))
      };
    }
  });

  /* ===== Divisibility ===== */
  function divTrick(k, title, tag, rule, why, how) {
    add({
      id: 'divisible-by-' + k, cat: 'div', level: k === 7 ? 3 : 1, type: 'yesno',
      title: title, tag: tag,
      formula: 'divisible by ' + k + '?',
      use: 'Checking whether a quantity can be split evenly into ' + k + ' groups.',
      rule: rule, why: why,
      mistakes: ['Applying the rule to the wrong digits.', 'Stopping before finishing the check.'],
      fields: ['Number'], ranges: [[1, 99999999]],
      gen: function (r) {
        var n = r.int(1000, 99999);
        if (r.chance(0.5)) { n = n - (n % k); if (n < 1000) { n += k * 400; } } else if (n % k === 0) { n += 1; }
        return [n];
      },
      q: function (i) { return 'Is ' + i[0] + ' divisible by ' + k + '? (yes or no)'; },
      expect: function (i) { return yn(i[0] % k === 0); },
      solve: function (i) { return how(i[0]); }
    });
  }

  function sumSteps(n, k) {
    var d = ds(n), s = d.reduce(function (a, b) { return a + b; }, 0), ok = s % k === 0;
    return {
      steps: [
        'Add the digits of ' + n + ': ' + d.join(' + ') + ' = ' + s + '.',
        s + ' ' + (ok ? 'is' : 'is not') + ' divisible by ' + k + ', so ' + n + ' ' + (ok ? 'is' : 'is not') + ' divisible by ' + k + '.'
      ],
      ans: yn(ok)
    };
  }

  divTrick(3, 'Divisibility by 3', 'Add the digits.',
    ['Add all the digits.', 'If the digit sum is divisible by 3, so is the number.'],
    ['10 leaves remainder 1 when divided by 3, so every place value behaves like 1. The number has the same remainder as its digit sum.'],
    function (n) { return sumSteps(n, 3); });

  divTrick(9, 'Divisibility by 9', 'Add the digits and check for 9.',
    ['Add all the digits.', 'If the digit sum is divisible by 9, so is the number.'],
    ['10 leaves remainder 1 when divided by 9, so each place value acts like 1 and the number has the same remainder as its digit sum.'],
    function (n) { return sumSteps(n, 9); });

  divTrick(4, 'Divisibility by 4', 'Check the last two digits.',
    ['Look at the number formed by the last two digits.', 'If it is divisible by 4, the whole number is.'],
    ['100 is divisible by 4, so everything above the last two digits is a multiple of 4 and only the last two digits matter.'],
    function (n) {
      var l = n % 100, ok = l % 4 === 0;
      return { steps: ['The last two digits of ' + n + ' are ' + pad2(l) + '.', pad2(l) + ' ' + (ok ? 'is' : 'is not') + ' divisible by 4, so ' + n + ' ' + (ok ? 'is' : 'is not') + '.'], ans: yn(ok) };
    });

  divTrick(8, 'Divisibility by 8', 'Check the last three digits.',
    ['Look at the number formed by the last three digits.', 'If it is divisible by 8, the whole number is.'],
    ['1000 is divisible by 8, so only the last three digits can change the remainder.'],
    function (n) {
      var l = n % 1000, ok = l % 8 === 0;
      return { steps: ['The last three digits of ' + n + ' are ' + String(l).padStart(3, '0') + '.', l + ' \u00f7 8 ' + (ok ? 'has no remainder' : 'leaves remainder ' + (l % 8)) + ', so ' + n + ' ' + (ok ? 'is' : 'is not') + ' divisible by 8.'], ans: yn(ok) };
    });

  divTrick(6, 'Divisibility by 6', 'Even and divisible by 3.',
    ['Check that the number is even.', 'Check that its digit sum is divisible by 3.', 'If both are true, the number is divisible by 6.'],
    ['6 = 2 \u00d7 3 and 2 and 3 share no factor, so a number divisible by both is divisible by 6.'],
    function (n) {
      var d = ds(n), s = d.reduce(function (a, b) { return a + b; }, 0), ev = n % 2 === 0, th = s % 3 === 0;
      return {
        steps: [
          n + ' ' + (ev ? 'is' : 'is not') + ' even (last digit ' + (n % 10) + ').',
          'Digit sum: ' + d.join(' + ') + ' = ' + s + ', which ' + (th ? 'is' : 'is not') + ' divisible by 3.',
          (ev && th) ? 'Both tests pass, so ' + n + ' is divisible by 6.' : 'At least one test fails, so ' + n + ' is not divisible by 6.'
        ],
        ans: yn(ev && th)
      };
    });

  divTrick(11, 'Divisibility by 11', 'Alternating sum of digits.',
    ['Starting from the right, add the digits in odd positions.', 'Add the digits in even positions.', 'If the difference is 0 or a multiple of 11, the number is divisible by 11.'],
    ['10 \u2261 \u22121 (mod 11), so place values alternate between +1 and \u22121 and the number has the same remainder as the alternating sum.'],
    function (n) {
      var d = ds(n).reverse(), a = 0, b = 0, k;
      for (k = 0; k < d.length; k++) { if (k % 2 === 0) { a += d[k]; } else { b += d[k]; } }
      var diff = a - b, ok = diff % 11 === 0;
      return {
        steps: [
          'Digits from the right: ' + d.join(', ') + '.',
          'Odd positions add to ' + a + ' and even positions add to ' + b + '.',
          'Difference: ' + a + ' \u2212 ' + b + ' = ' + fmt(diff) + ', which ' + (ok ? 'is' : 'is not') + ' a multiple of 11.',
          n + ' ' + (ok ? 'is' : 'is not') + ' divisible by 11.'
        ],
        ans: yn(ok)
      };
    });

  divTrick(7, 'Divisibility by 7', 'Double the last digit and subtract.',
    ['Remove the last digit and double it.', 'Subtract the doubled digit from the rest of the number.', 'Repeat until the number is small. If it is 0 or a multiple of 7, the original is divisible by 7.'],
    ['10a + b is divisible by 7 exactly when a \u2212 2b is: multiplying a \u2212 2b by 10 gives 10a \u2212 20b, which differs from 10a + b by 21b, a multiple of 7.'],
    function (n) {
      var x = n, steps = [], guard = 0, last, rest;
      while (x >= 100 && guard < 12) {
        last = x % 10; rest = Math.floor(x / 10);
        steps.push(x + ': ' + rest + ' \u2212 2 \u00d7 ' + last + ' = ' + Math.abs(rest - 2 * last) + (rest - 2 * last < 0 ? ' (ignore the sign)' : ''));
        x = Math.abs(rest - 2 * last); guard++;
      }
      var ok = x % 7 === 0;
      return {
        steps: ['Repeat: remove the last digit, double it and subtract it from the rest.'].concat(steps.length ? steps : ['The number is already small.']).concat([x + ' ' + (ok ? 'is' : 'is not') + ' a multiple of 7, so ' + n + ' ' + (ok ? 'is' : 'is not') + ' divisible by 7.']),
        ans: yn(ok)
      };
    });

  add({
    id: 'casting-out-nines', cat: 'div', level: 2, type: 'yesno',
    title: 'Casting out nines',
    tag: 'Check a product by comparing digit roots.',
    formula: 'root(a) \u00d7 root(b) \u2261 root(a\u00d7b) (mod 9)',
    use: 'Catching arithmetic mistakes in long multiplications and bills.',
    rule: ['Find the digital root of each factor by adding digits until one digit remains.', 'Multiply the two roots and reduce to a digital root.', 'Find the digital root of the claimed answer.', 'If the roots differ, the answer is wrong. If they match it is probably right.'],
    why: ['A number and its digit sum have the same remainder when divided by 9, so the remainders of a product must multiply the same way.'],
    mistakes: ['Treating a matching check as proof. It only rules out many errors.'],
    fields: ['First factor', 'Second factor', 'Claimed product'], ranges: [[1, 99999], [1, 99999], [1, 99999999]],
    gen: function (r) {
      var a = r.int(12, 99), b = r.int(12, 99), c = a * b;
      if (r.chance(0.5)) { var k = r.int(1, 8); c = c + (r.chance(0.5) ? k : -k); }
      return [a, b, c];
    },
    q: function (i) { return 'Does ' + i[0] + ' \u00d7 ' + i[1] + ' = ' + i[2] + ' pass the casting-out-nines check? (yes or no)'; },
    expect: function (i) { return yn((i[0] % 9) * (i[1] % 9) % 9 === i[2] % 9); },
    solve: function (i) {
      var ra = digitalRoot(i[0]), rb = digitalRoot(i[1]), rc = digitalRoot(i[2]), prod = digitalRoot(ra * rb), ok = prod === rc;
      return {
        steps: [
          'Digital roots: ' + i[0] + ' \u2192 ' + ra + ', ' + i[1] + ' \u2192 ' + rb + '.',
          'Multiply the roots: ' + ra + ' \u00d7 ' + rb + ' = ' + (ra * rb) + ', whose digital root is ' + prod + '.',
          'Digital root of the claimed answer ' + i[2] + ' is ' + rc + '.',
          ok ? 'The roots match, so the answer passes the check.' : 'The roots differ (' + prod + ' vs ' + rc + '), so the answer is wrong.'
        ],
        ans: yn(ok)
      };
    }
  });

  /* ===== Number theory ===== */
  function euclid(a, b) {
    var steps = [], x = Math.max(a, b), y = Math.min(a, b), q, r;
    while (y !== 0) { q = Math.floor(x / y); r = x % y; steps.push(x + ' = ' + q + ' \u00d7 ' + y + ' + ' + r); x = y; y = r; }
    return { g: x, steps: steps };
  }

  add({
    id: 'hcf-euclid', cat: 'nt', level: 2, type: 'number',
    title: 'HCF by repeated division',
    tag: 'Divide, keep the remainder, repeat.',
    formula: 'gcd(a, b) = gcd(b, a mod b)',
    use: 'Simplifying fractions and cutting items into the biggest equal groups.',
    rule: ['Divide the larger number by the smaller.', 'Replace the pair by (smaller, remainder).', 'Repeat until the remainder is 0. The last divisor is the HCF.'],
    why: ['Any number that divides both a and b also divides a mod b, and vice versa. So the HCF does not change at each step, and the numbers shrink until the remainder is 0.'],
    mistakes: ['Stopping when the remainder is 1 even though it may not be the end.', 'Reading the remainder as the answer instead of the last divisor.'],
    fields: ['First number', 'Second number'], ranges: [[1, 99999], [1, 99999]],
    gen: function (r) { var g = r.int(2, 14); return [g * r.int(3, 30), g * r.int(3, 30)]; },
    q: function (i) { return 'Find the HCF of ' + i[0] + ' and ' + i[1] + '.'; },
    expect: function (i) { return A(gcd(i[0], i[1])); },
    solve: function (i) {
      var e = euclid(i[0], i[1]);
      return {
        steps: ['Divide repeatedly, keeping the remainder:'].concat(e.steps).concat(['The last non-zero divisor is ' + e.g + ', so HCF(' + i[0] + ', ' + i[1] + ') = ' + e.g + '.']),
        ans: A(e.g)
      };
    }
  });

  add({
    id: 'lcm-from-hcf', cat: 'nt', level: 2, type: 'number',
    title: 'LCM from the HCF',
    tag: 'Multiply the numbers, divide by the HCF.',
    formula: 'LCM \u00d7 HCF = a \u00d7 b',
    use: 'Finding when two repeating events line up, like buses every 12 and 18 minutes.',
    rule: ['Find the HCF using repeated division.', 'Multiply the two numbers.', 'Divide the product by the HCF.'],
    why: ['Every prime power that appears in a or b appears in exactly one of the LCM and HCF per pair, so LCM \u00d7 HCF counts each prime factor of a \u00d7 b exactly once.'],
    mistakes: ['Dividing by the wrong number or forgetting to find the HCF first.'],
    fields: ['First number', 'Second number'], ranges: [[1, 9999], [1, 9999]],
    gen: function (r) { var g = r.int(2, 12); return [g * r.int(2, 15), g * r.int(2, 15)]; },
    q: function (i) { return 'Find the LCM of ' + i[0] + ' and ' + i[1] + '.'; },
    expect: function (i) { return A(i[0] * i[1] / gcd(i[0], i[1])); },
    solve: function (i) {
      var e = euclid(i[0], i[1]), p = i[0] * i[1];
      return {
        steps: ['HCF by repeated division: ' + (e.steps.length ? e.steps.join('; ') : 'no steps needed') + ', so HCF = ' + e.g + '.', 'Product: ' + i[0] + ' \u00d7 ' + i[1] + ' = ' + p + '.', 'LCM = ' + p + ' \u00f7 ' + e.g + ' = ' + (p / e.g) + '.'],
        ans: A(p / e.g)
      };
    }
  });

  /* ===== Everyday arithmetic ===== */
  add({
    id: 'add-by-compensation', cat: 'day', level: 1, type: 'number',
    title: 'Add or subtract by compensation',
    tag: 'Use the nearby round number, then fix it.',
    formula: 'a + b = a + r \u2212 (r \u2212 b)',
    use: 'Adding 298 or subtracting 197 in your head while shopping or budgeting.',
    rule: ['Round the second number to a nearby round number r.', 'Add (or subtract) r.', 'Correct by the small difference, in the opposite direction.'],
    why: ['b = r \u2212 c, so a + b = a + r \u2212 c, and a \u2212 b = a \u2212 r + c.'],
    mistakes: ['Correcting in the wrong direction.'],
    fields: ['First number a', 'Second number b', 'Operation (1 = add, 0 = subtract)'], ranges: [[1, 99999], [1, 99999], [0, 1]],
    valid: function (i) { return (i[2] === 1 || i[2] === 0) ? ((i[2] === 0 && i[0] < i[1]) ? 'For subtraction, the first number must be bigger.' : '') : 'Operation must be 1 (add) or 0 (subtract).'; },
    gen: function (r) { var big = r.int(1, 9) * 100, c = r.int(1, 6), b = big - c, op = r.chance(0.5) ? 1 : 0, a = op === 0 ? b + r.int(150, 600) : r.int(150, 900); return [a, b, op]; },
    q: function (i) { return 'Calculate ' + i[0] + (i[2] === 1 ? ' + ' : ' \u2212 ') + i[1] + '.'; },
    expect: function (i) { return A(i[2] === 1 ? i[0] + i[1] : i[0] - i[1]); },
    solve: function (i) {
      var a = i[0], b = i[1], op = i[2], base = (b % 100 >= 90 || b % 100 <= 10) ? 100 : 10, rr = Math.round(b / base) * base, diff = rr - b, st = [];
      st.push('Round ' + b + ' to ' + rr + ' (difference ' + fmt(Math.abs(diff)) + ').');
      if (op === 1) {
        st.push(a + ' + ' + rr + ' = ' + (a + rr) + '.');
        st.push(diff >= 0 ? 'We added ' + diff + ' too much, so take it away: ' + (a + rr) + ' \u2212 ' + diff + ' = ' + (a + b) + '.' : 'We added ' + (-diff) + ' too little, so add it: ' + (a + rr) + ' + ' + (-diff) + ' = ' + (a + b) + '.');
      } else {
        st.push(a + ' \u2212 ' + rr + ' = ' + (a - rr) + '.');
        st.push(diff >= 0 ? 'We subtracted ' + diff + ' too much, so add it back: ' + (a - rr) + ' + ' + diff + ' = ' + (a - b) + '.' : 'We subtracted ' + (-diff) + ' too little, so take it off: ' + (a - rr) + ' \u2212 ' + (-diff) + ' = ' + (a - b) + '.');
      }
      return { steps: st, ans: A(op === 1 ? a + b : a - b) };
    }
  });

  add({
    id: 'subtract-from-power-of-ten', cat: 'day', level: 1, type: 'number',
    title: 'Subtract from 100, 1000 or 10000',
    tag: 'All from 9, last one from 10.',
    formula: '10^k \u2212 n: subtract each digit from 9, the last non-zero digit from 10',
    use: 'Working out change from a round note, such as 1000 \u2212 463.',
    rule: ['Write n with leading zeros to match the number of zeros in the base.', 'Subtract each digit from 9, except the last non-zero digit.', 'Subtract the last non-zero digit from 10. Trailing zeros stay zero.'],
    why: ['10^k \u2212 n = (10^k \u2212 1 \u2212 n) + 1. The number 10^k \u2212 1 is all nines, so subtracting digit by digit never needs borrowing. The final +1 makes the last non-zero digit come from 10.'],
    mistakes: ['Using 10 for every digit.', 'Forgetting leading zeros, for example 1000 \u2212 47 needs 047.'],
    fields: ['Number n', 'Base (100, 1000 or 10000)'], ranges: [[1, 9999], [100, 10000]],
    valid: function (i) { return ([100, 1000, 10000].indexOf(i[1]) < 0) ? 'The base must be 100, 1000 or 10000.' : (i[0] >= i[1] ? 'The number must be smaller than the base.' : ''); },
    gen: function (r) { var base = r.pick([100, 1000, 1000, 10000]); return [r.int(1, base - 1), base]; },
    q: function (i) { return 'Calculate ' + i[1] + ' \u2212 ' + i[0] + '.'; },
    expect: function (i) { return A(i[1] - i[0]); },
    solve: function (i) {
      var n = i[0], base = i[1], k = String(base).length - 1, s = String(n).padStart(k, '0'), L = -1, j, out = [], notes = [];
      for (j = 0; j < s.length; j++) { if (s[j] !== '0') { L = j; } }
      for (j = 0; j < s.length; j++) {
        var d = +s[j];
        if (j < L) { out.push(9 - d); notes.push('9 \u2212 ' + d + ' = ' + (9 - d)); }
        else if (j === L) { out.push(10 - d); notes.push('10 \u2212 ' + d + ' = ' + (10 - d)); }
        else { out.push(0); notes.push('0 stays 0'); }
      }
      return {
        steps: [
          'Write ' + n + ' with ' + k + ' digits: ' + s + '.',
          'Go digit by digit: ' + notes.join('; ') + '.',
          'The result digits are ' + out.join('') + ', so ' + base + ' \u2212 ' + n + ' = ' + (base - n) + '.'
        ],
        ans: A(base - n)
      };
    }
  });

  add({
    id: 'mean-by-assumed-value', cat: 'day', level: 2, type: 'number',
    title: 'Averages with an assumed mean',
    tag: 'Work with small differences from a guess.',
    formula: 'mean = A + (sum of differences) \u00f7 n',
    use: 'Averaging test scores, daily sales or temperatures that sit close together.',
    rule: ['Pick a convenient number A near the values.', 'Write each value minus A (the differences).', 'Add the differences and divide by n.', 'Add the result to A.'],
    why: ['Each value is A + d. The mean of the values is therefore A plus the mean of the differences, and small differences are easier to add than big numbers.'],
    mistakes: ['Forgetting to add A back at the end.', 'Dividing by the wrong count.'],
    fields: ['Value 1', 'Value 2', 'Value 3', 'Value 4', 'Value 5'], ranges: [[0, 99999], [0, 99999], [0, 99999], [0, 99999], [0, 99999]],
    gen: function (r) { var base = r.int(40, 90), out = [], k; for (k = 0; k < 5; k++) { out.push(base + r.int(-8, 8)); } return out; },
    q: function (i) { return 'Find the mean of ' + i.join(', ') + '.'; },
    expect: function (i) { return A(i.reduce(function (a, b) { return a + b; }, 0) / i.length); },
    solve: function (i) {
      var mn = Math.min.apply(null, i), mx = Math.max.apply(null, i), a = Math.round(((mn + mx) / 2) / 5) * 5;
      var diffs = i.map(function (v) { return v - a; }), s = diffs.reduce(function (p, c) { return p + c; }, 0), mean = a + s / i.length;
      return {
        steps: [
          'Choose an assumed mean A = ' + a + ', close to all the values.',
          'Differences from A: ' + diffs.map(fmt).join(', ') + '.',
          'Sum of differences = ' + fmt(s) + '. Divide by ' + i.length + ': ' + fmt(s / i.length) + '.',
          'Mean = ' + a + ' + (' + fmt(s / i.length) + ') = ' + fmt(mean) + '.'
        ],
        ans: A(mean)
      };
    }
  });

  add({
    id: 'speed-conversion', cat: 'day', level: 1, type: 'number',
    title: 'km/h and m/s conversions',
    tag: 'Multiply by 5/18 one way, by 18/5 the other.',
    formula: 'km/h \u00d7 5/18 = m/s; m/s \u00d7 18/5 = km/h',
    use: 'Train and car speeds in physics and travel problems.',
    rule: ['km/h to m/s: multiply by 5 and divide by 18.', 'm/s to km/h: multiply by 18 and divide by 5.'],
    why: ['1 km = 1000 m and 1 hour = 3600 s, so 1 km/h = 1000/3600 m/s = 5/18 m/s.'],
    mistakes: ['Multiplying by the wrong fraction (18/5 instead of 5/18).'],
    fields: ['Speed', 'Direction (1 = km/h to m/s, 0 = m/s to km/h)'], ranges: [[1, 99999], [0, 1]],
    valid: function (i) { return (i[1] === 0 || i[1] === 1) ? '' : 'Direction must be 1 or 0.'; },
    gen: function (r) { return r.chance(0.5) ? [18 * r.int(2, 60), 1] : [5 * r.int(2, 80), 0]; },
    q: function (i) { return i[1] === 1 ? 'Convert ' + i[0] + ' km/h to m/s.' : 'Convert ' + i[0] + ' m/s to km/h.'; },
    expect: function (i) { return A(i[1] === 1 ? i[0] * 5 / 18 : i[0] * 18 / 5); },
    solve: function (i) {
      var v = i[0], res = i[1] === 1 ? v * 5 / 18 : v * 18 / 5;
      return {
        steps: i[1] === 1 ? [
          'Going from km/h to m/s, multiply by 5/18.',
          v + ' \u00f7 18 \u00d7 5 = ' + fmt(v / 18) + ' \u00d7 5 = ' + fmt(res) + ' m/s.'
        ] : [
          'Going from m/s to km/h, multiply by 18/5.',
          v + ' \u00f7 5 \u00d7 18 = ' + fmt(v / 5) + ' \u00d7 18 = ' + fmt(res) + ' km/h.'
        ],
        ans: A(res)
      };
    }
  });

  add({
    id: 'add-fractions-crosswise', cat: 'day', level: 2, type: 'text',
    title: 'Add fractions crosswise',
    tag: 'Cross-multiply, add, and divide by the product of the bottoms.',
    formula: 'a/b + c/d = (ad + bc) / bd',
    use: 'Recipes, time and measurement: 1/3 cup plus 1/4 cup.',
    rule: ['Multiply the top of each fraction by the bottom of the other.', 'Add those two products. That is the new top.', 'Multiply the bottoms for the new bottom.', 'Simplify by dividing both by their HCF.'],
    why: ['Rewriting both fractions over the common denominator bd gives ad/bd + bc/bd.'],
    mistakes: ['Adding the bottoms together.', 'Forgetting to simplify.'],
    fields: ['Top a', 'Bottom b', 'Top c', 'Bottom d'], ranges: [[1, 99], [1, 99], [1, 99], [1, 99]],
    gen: function (r) { var b = r.int(2, 12), d = r.int(2, 12); return [r.int(1, b - 1), b, r.int(1, d - 1), d]; },
    q: function (i) { return 'Add ' + i[0] + '/' + i[1] + ' + ' + i[2] + '/' + i[3] + ' and simplify. Write the answer like 5/6.'; },
    expect: function (i) { var n = i[0] * i[3] + i[2] * i[1], dd = i[1] * i[3], g = gcd(n, dd); return (dd / g === 1) ? String(n / g) : (n / g) + '/' + (dd / g); },
    solve: function (i) {
      var a = i[0], b = i[1], c = i[2], d = i[3], n = a * d + c * b, dd = b * d, g = gcd(n, dd);
      var out = (dd / g === 1) ? String(n / g) : (n / g) + '/' + (dd / g);
      return {
        steps: [
          'Cross-multiply: ' + a + ' \u00d7 ' + d + ' = ' + (a * d) + ' and ' + c + ' \u00d7 ' + b + ' = ' + (c * b) + '.',
          'New top: ' + (a * d) + ' + ' + (c * b) + ' = ' + n + '. New bottom: ' + b + ' \u00d7 ' + d + ' = ' + dd + '.',
          'That gives ' + n + '/' + dd + '. The HCF of ' + n + ' and ' + dd + ' is ' + g + '.',
          'Simplified: ' + out + '.'
        ],
        ans: out
      };
    }
  });

  /* ---------- shared utilities that depend on tricks ---------- */
  function signed(n) { return (n < 0 ? '\u2212 ' : '+ ') + Math.abs(n); }
  function signedPct(n) { return (n < 0 ? '\u2212' : '+') + Math.abs(n) + '%'; }
  function findRoots(B, C) {
    var p, q;
    for (p = -400; p <= 400; p++) { q = -B - p; if (p <= q && p * q === C) { return [p, q]; } }
    return null;
  }

  function norm(type, s) {
    s = String(s == null ? '' : s).replace(/\u2212/g, '-').replace(/,\s*/g, ',').replace(/\s+/g, '').toLowerCase();
    if (type === 'yesno') { if (s === 'y' || s === 'yes' || s === 'true') { return 'yes'; } if (s === 'n' || s === 'no' || s === 'false') { return 'no'; } return s; }
    if (type === 'number') { var v = parseFloat(s); return isNaN(v) ? '' : A(v); }
    if (s.indexOf(',') >= 0) { var parts = s.split(',').map(parseFloat).filter(function (x) { return !isNaN(x); }); parts.sort(function (x, y) { return x - y; }); return parts.join(','); }
    return s;
  }

  function checkAnswer(trick, input, ans) {
    var a = norm(trick.type, input), b = norm(trick.type, ans);
    if (a === '') { return false; }
    if (trick.type === 'number') { return Math.abs(parseFloat(a) - parseFloat(b)) < 0.0005; }
    return a === b;
  }

  function validate(trick, inputs) {
    var k, v;
    if (inputs.length !== trick.fields.length) { return 'Please fill in every box.'; }
    for (k = 0; k < inputs.length; k++) {
      v = inputs[k];
      if (typeof v !== 'number' || isNaN(v) || Math.floor(v) !== v) { return 'Use whole numbers in every box.'; }
      if (v < trick.ranges[k][0] || v > trick.ranges[k][1]) { return trick.fields[k] + ' should be between ' + trick.ranges[k][0] + ' and ' + trick.ranges[k][1] + '.'; }
    }
    return trick.valid ? trick.valid(inputs) : '';
  }

  function byId(id) { var k; for (k = 0; k < T.length; k++) { if (T[k].id === id) { return T[k]; } } return null; }

  function makeProblem(trick, seed) {
    var r = RNG(seed), inp = trick.gen(r), sol = trick.solve(inp);
    return { inputs: inp, question: trick.q(inp), steps: sol.steps, answer: sol.ans };
  }

  function answerHint(trick, p) {
    if (trick.type === 'yesno') { return 'Type yes or no.'; }
    if (trick.id === 'factor-quadratic') { return 'Type both roots, smaller first, like -3, 4.'; }
    if (trick.id === 'add-fractions-crosswise') { return 'Type a fraction such as 5/6, or a whole number.'; }
    return 'Type a number.';
  }

  var api = {
    tricks: T, categories: CAT, byId: byId, RNG: RNG, makeProblem: makeProblem,
    norm: norm, checkAnswer: checkAnswer, validate: validate, fmt: fmt, gcd: gcd, answerHint: answerHint
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  else { root.TrickEngine = api; }
}(typeof self !== 'undefined' ? self : this));
