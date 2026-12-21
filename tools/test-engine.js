const E = require('../assets/js/engine.js');
let bad = 0, total = 0;
for (const t of E.tricks) {
  const seen = new Set();
  for (let s = 1; s <= 400; s++) {
    const p = E.makeProblem(t, s * 7919 + 13);
    total++;
    const exp = t.expect(p.inputs);
    const err = E.validate(t, p.inputs);
    if (err) { console.log('INVALID gen', t.id, p.inputs, err); bad++; }
    if (E.norm(t.type, p.answer) !== E.norm(t.type, exp)) { console.log('MISMATCH', t.id, p.inputs, p.answer, exp); bad++; }
    if (!E.checkAnswer(t, p.answer, exp)) { console.log('CHECKFAIL', t.id, p.inputs); bad++; }
    if (p.steps.some(x => /NaN|undefined/.test(x)) || /NaN|undefined/.test(p.question)) { console.log('BADTEXT', t.id, p.inputs); bad++; }
    seen.add(p.inputs.join(','));
  }
  console.log(t.id.padEnd(30), 'distinct inputs in 400 draws:', seen.size);
}
console.log('tricks', E.tricks.length, 'checks', total, 'problems', bad);
