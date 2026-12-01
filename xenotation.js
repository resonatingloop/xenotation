// Keep a sorted prime table. A prime's one-based position is its TX index.
const limit = 1_000_000;
const primes = [];

function buildPrimes() {
  const composite = new Uint8Array(limit + 1);
  for (let n = 2; n <= limit; n++) {
    if (composite[n]) continue;
    primes.push(n);
    for (let multiple = n * n; multiple <= limit; multiple += n) {
      composite[multiple] = 1;
    }
  }
}

function factors(n) {
  const result = [];
  for (const prime of primes) {
    if (prime * prime > n) break;
    while (n % prime === 0) {
      result.push(prime);
      n /= prime;
    }
  }
  if (n > 1) result.push(n);
  return result;
}

function primeIndex(prime) {
  let low = 0;
  let high = primes.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (primes[middle] < prime) low = middle + 1;
    else high = middle;
  }
  return low + 1;
}

function encode(n) {
  if (n === 0) return '((-P)):';
  if (n === 1) return '(-P):';
  return factors(n).map(p => p === 2 ? ':' : '(' + encode(primeIndex(p)) + ')').join('');
}

buildPrimes();

// Read sibling forms as a product; a group indexes the prime table starting at one.
function decode(source) {
  const text = source.replace(/\s/g, '').replace(/[•·]/g, ':');
  if (!text) return {error: 'Enter a tic form.'};
  if (text.length > 256) return {error: 'Use a form of at most 256 symbols.'};
  if (text === '(-P):') return {value: 1, detail: 'The deplex form for one.'};
  if (text === '((-P)):') return {value: 0, detail: 'The deplex form for zero.'};

  const groups = [[]];
  let inside = [];
  const rangeError = {error: 'This form exceeds the calculator’s limit of 1,000,000.'};
  for (const mark of text) {
    const group = groups[groups.length - 1];
    if (mark === '(') {
      groups.push([]);
    } else if (mark === ':') {
      group.push(2);
    } else if (mark === ')') {
      if (groups.length === 1) return {error: 'Remove the extra closing parenthesis.'};
      if (!group.length) return {error: 'Put a tic form inside the empty parentheses.'};
      const index = product(group);
      if (index > primes.length) return rangeError;
      inside = groups.pop();
      groups[groups.length - 1].push(primes[index - 1]);
    } else {
      return {error: 'Use tics and parentheses, or the forms (-P): and ((-P)):.'};
    }
  }
  if (groups.length > 1) return {error: 'Close the open parentheses to finish the form.'};
  const parts = groups[0];
  const value = product(parts);
  if (value > limit) return rangeError;
  let detail;
  if (parts.length > 1) detail = parts.join(' × ') + ' = ' + value;
  else if (value === 2) detail = 'One tic stands for two.';
  else {
    const index = product(inside);
    const expression = inside.length > 1 ? inside.join(' × ') + ' = ' + index : String(index);
    detail = 'The enclosed form gives ' + expression + '. Prime number ' + index + ' is ' + value + '.';
  }
  return {value, detail};
}

function product(values) {
  let result = 1;
  for (const value of values) {
    result *= value;
    if (result > limit) break;
  }
  return result;
}

if (typeof module !== 'undefined' && module.exports) module.exports = {encode, decode};
