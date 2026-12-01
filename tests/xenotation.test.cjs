const test = require('node:test');
const assert = require('node:assert/strict');
const {encode, decode} = require('../xenotation.js');

test('tic dots, factor order, nesting and the extended matrix', () => {
  for (const [form, n] of [
    ['((-P)):', 0], ['(-P):', 1], [':(:)', 6], ['(•) ·', 6],
    ['(::)', 7], ['(:(:))', 13], ['((:):)', 13], ['((:))(((:)))', 55]
  ]) assert.equal(decode(form).value, n);
  assert.match(decode('(:):').detail, /3 × 2/);
  assert.match(decode('(::)').detail, /2 × 2 = 4/);
});

test('incomplete, malformed and out-of-range expressions', () => {
  for (const form of ['', '(:', '():', '(:))', '::x', '9', '('.repeat(300),
    ':'.repeat(20), '(' + ':'.repeat(17) + ')']) {
    assert.equal(decode(form).value, undefined);
    assert.ok(decode(form).error);
  }
});

test('every supported number survives a round trip', () => {
  for (let n = 0; n <= 1_000_000; n++) assert.equal(decode(encode(n)).value, n);
});
