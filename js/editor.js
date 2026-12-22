// Phone-friendly code editor: colour highlighting, auto-indent, and a key bar
// for the symbols that are a pain to find on a phone keyboard.
import { highlight } from './markup.js';
import { cleanCode } from './python.js';

const KEYS = [
  { label: '⇥', text: '    ', title: 'Indent (4 spaces)', cls: 'k-wide' },
  { label: 'print()', text: 'print()', back: 1, cls: 'k-word' },
  { label: 'pet.', text: 'pet.', cls: 'k-word k-pet' },
  { label: '( )', text: '()', back: 1 },
  { label: '" "', text: '""', back: 1 },
  { label: ':', text: ':' },
  { label: '=', text: ' = ' },
  { label: '==', text: ' == ' },
  { label: '+', text: ' + ' },
  { label: '-', text: ' - ' },
  { label: '*', text: ' * ' },
  { label: '/', text: ' / ' },
  { label: '<', text: ' < ' },
  { label: '>', text: ' > ' },
  { label: '[ ]', text: '[]', back: 1 },
  { label: '{ }', text: '{}', back: 1 },
  { label: '_', text: '_' },
  { label: ',', text: ', ' },
  { label: '.', text: '.' },
  { label: '#', text: '# ' },
  { label: "' '", text: "''", back: 1 },
  { label: '%', text: ' % ' },
];

export function createEditor(container, { value = '', onRun, placeholder = '# Type your code here' } = {}) {
  container.classList.add('editor');
  container.innerHTML = `
    <div class="ed-area">
      <pre class="ed-hl" aria-hidden="true"></pre>
      <textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"
        enterkeyhint="enter" aria-label="Code editor" placeholder="${placeholder}"></textarea>
    </div>
    <div class="keybar" role="toolbar" aria-label="Code symbols"></div>`;
  const ta = container.querySelector('textarea');
  const hl = container.querySelector('.ed-hl');
  const bar = container.querySelector('.keybar');

  const sync = () => {
    hl.innerHTML = highlight(ta.value) + '\n ';
    ta.style.height = 'auto';
    ta.style.height = Math.max(ta.scrollHeight, 96) + 'px';
  };

  function insert(text, back = 0) {
    if (document.activeElement !== ta) {
      ta.focus({ preventScroll: true });
    }
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch { ok = false; }
    if (!ok) ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
    if (back) {
      const p = ta.selectionStart - back;
      ta.setSelectionRange(p, p);
    }
    sync();
  }

  for (const k of KEYS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'key ' + (k.cls || '');
    b.textContent = k.label;
    if (k.title) b.title = k.title;
    b.addEventListener('pointerdown', e => e.preventDefault());
    b.addEventListener('mousedown', e => e.preventDefault());
    b.addEventListener('click', () => insert(k.text, k.back || 0));
    bar.appendChild(b);
  }

  ta.addEventListener('beforeinput', e => {
    const s = ta.selectionStart;
    const v = ta.value;
    if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') {
      e.preventDefault();
      const lineStart = v.lastIndexOf('\n', s - 1) + 1;
      const line = v.slice(lineStart, s);
      let indent = line.match(/^ */)[0];
      if (/:\s*$/.test(line)) indent += '    ';
      insert('\n' + indent);
    } else if (e.inputType === 'deleteContentBackward' && s === ta.selectionEnd && s > 0) {
      const lineStart = v.lastIndexOf('\n', s - 1) + 1;
      const before = v.slice(lineStart, s);
      if (before.length >= 4 && /^ +$/.test(before) && before.length % 4 === 0) {
        e.preventDefault();
        ta.setSelectionRange(s - 4, s);
        insert('');
      }
    }
  });

  ta.addEventListener('input', () => {
    const fixed = cleanCode(ta.value);
    if (fixed !== ta.value) {
      const p = ta.selectionStart;
      ta.value = fixed;
      ta.setSelectionRange(p, p);
    }
    sync();
  });

  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab') { e.preventDefault(); insert('    '); }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && onRun) { e.preventDefault(); onRun(); }
  });

  ta.value = value;
  requestAnimationFrame(sync);
  sync();

  return {
    get value() { return ta.value; },
    set value(v) { ta.value = v; sync(); },
    focus() { ta.focus(); },
    el: container,
  };
}
