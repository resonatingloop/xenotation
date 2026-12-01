const input = document.querySelector('#source');
const notation = document.querySelector('#notation');
const explanation = document.querySelector('#derivation');
const error = document.querySelector('#error');
const copyButton = document.querySelector('#copy');
const statusMessage = document.querySelector('#copy-status');
const examples = document.querySelectorAll('[data-example]');
let revision = 0;
let timer;
let lastFeedback = '';

const modes = {
  write: {
    label: 'Decimal input', result: 'Tic xenotation', keyboard: 'numeric',
    help: 'Whole numbers from 0 to 1,000,000.', examples: ['7', '55', '127', '709']
  },
  read: {
    label: 'Tic input', result: 'Decimal result', keyboard: 'text',
    help: 'Use colons or tic dots (•) and parentheses.', examples: [':(:)', '(:):', '(::)', '((:))']
  }
};
let mode = 'write';
const drafts = {write: input.value, read: ''};
let current;

function convertDecimal(raw) {
  const n = Number(raw);
  if (!/^\d+$/.test(raw) || n > limit) return {error: 'Enter a whole number within the range above.'};
  const parts = factors(n);
  let detail;
  if (n < 2) detail = n + ' · deplex form';
  else if (n === 2) detail = '2 · the first prime';
  else if (parts.length === 1) detail = n + ' · prime at index ' + primeIndex(n);
  else detail = n + ' = ' + parts.join(' × ');
  return {value: encode(n), detail};
}

function render() {
  revision++;
  clearTimeout(timer);
  statusMessage.textContent = '';
  const raw = input.value.trim();
  current = mode === 'read' ? decode(raw) : convertDecimal(raw);
  const valid = current.value !== undefined;
  copyButton.disabled = !valid;
  input.setAttribute('aria-invalid', String(Boolean(raw) && !valid));
  error.textContent = raw && !valid ? current.error : '';
  notation.textContent = valid ? String(current.value) : '—';
  explanation.textContent = valid ? current.detail : '';
  for (const button of examples) {
    button.classList.toggle('current', button.textContent === raw);
  }
}

function selectMode(next) {
  drafts[mode] = input.value;
  // Carry the result across while preserving equivalent spellings the reader typed.
  if (current && current.value !== undefined) {
    const previous = next === 'read' ? decode(drafts.read) : convertDecimal(drafts.write.trim());
    const sameValue = next === 'read'
      ? previous.value === Number(input.value)
      : Number(drafts.write) === current.value && previous.value !== undefined;
    if (!sameValue) drafts[next] = String(current.value);
  }
  mode = next;
  const config = modes[mode];
  input.value = drafts[mode];
  input.inputMode = config.keyboard;
  document.querySelector('label[for="source"]').textContent = config.label;
  document.querySelector('#range').textContent = config.help;
  document.querySelector('#result-label').textContent = config.result;
  examples.forEach((button, i) => { button.textContent = config.examples[i]; });
  render();
}

for (const radio of document.querySelectorAll('input[name="direction"]')) {
  radio.addEventListener('change', () => selectMode(radio.value));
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
    input.value = button.textContent;
    render();
  });
}
if (new URLSearchParams(location.search).get('mode') === 'read') {
  drafts.read = '(::)';
  document.querySelector('#read').checked = true;
  selectMode('read');
} else {
  document.querySelector('#write').checked = true;
  render();
}
