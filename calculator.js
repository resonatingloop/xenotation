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

const input = document.querySelector('#decimal');
const notation = document.querySelector('#notation');
const explanation = document.querySelector('#derivation');
const error = document.querySelector('#error');
const copyButton = document.querySelector('#copy');
const statusMessage = document.querySelector('#copy-status');
const examples = document.querySelectorAll('[data-number]');
let revision = 0;
let timer;
let lastFeedback = '';

function render() {
  revision++;
  clearTimeout(timer);
  statusMessage.textContent = '';
  const raw = input.value.trim();
  const n = Number(raw);
  const valid = /^\d+$/.test(raw) && n <= limit;
  copyButton.disabled = !valid;
  input.setAttribute('aria-invalid', String(Boolean(raw) && !valid));
  error.textContent = raw && !valid ? 'Enter a whole number within the range above.' : '';
  for (const button of examples) {
    button.classList.toggle('current', valid && Number(button.dataset.number) === n);
  }
  notation.textContent = valid ? encode(n) : '—';
  if (!valid) explanation.textContent = raw ? 'Awaiting a valid input' : 'Enter a whole number';
  else if (n < 2) explanation.textContent = n + ' · deplex form';
  else {
    const parts = factors(n);
    if (n === 2) explanation.textContent = '2 · the first prime';
    else if (parts.length === 1) explanation.textContent = n + ' · prime at index ' + primeIndex(n);
    else explanation.textContent = n + ' = ' + parts.join(' × ');
  }
}

async function copyNotation() {
  if (copyButton.disabled) return;
  const version = revision;
  let message;
  try {
    await navigator.clipboard.writeText(notation.textContent);
    message = 'Copied';
  } catch {
    if (version !== revision) return;
    const range = document.createRange();
    range.selectNodeContents(notation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    message = 'Text selected. Use your device’s copy command.';
  }
  if (version !== revision) return;
  clearTimeout(timer);
  if (message === lastFeedback) message += '\u00a0';
  lastFeedback = message;
  statusMessage.textContent = message;
  timer = setTimeout(() => { statusMessage.textContent = ''; }, 5000);
}

if ('CommandEvent' in window && 'commandForElement' in HTMLButtonElement.prototype) {
  notation.addEventListener('command', event => {
    if (event.command === '--copy') copyNotation();
  });
} else copyButton.addEventListener('click', copyNotation);

input.addEventListener('input', render);
for (const button of examples) {
  button.addEventListener('click', () => {
    input.value = button.dataset.number;
    render();
  });
}
buildPrimes();
render();
