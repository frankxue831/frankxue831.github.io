// Both experiments read the same recorded results as their HTML tables.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const demo = byId('bit-demo');
  if (demo) {
    const original = byId('base-digest').textContent;
    const rows = byId('flip-table').tBodies[0].rows;
    const squares = Array.from({ length: 256 }, () => document.createElement('i'));
    byId('flip-map').append(...squares);

    function compare() {
      const choice = demo.querySelector('input:checked');
      const [, hex, count, digest] = rows[Number(choice.value)].cells;
      const bytes = hex.textContent.match(/../g);
      byId('flip-hex').textContent = bytes.join(' ');
      byId('flip-text').textContent = bytes.map(pair => {
        const byte = parseInt(pair, 16);
        return byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '\\x' + pair;
      }).join('');
      byId('flip-count').textContent = count.textContent;
      const changed = digest.textContent;
      byId('flip-digest').textContent = changed;
      // Each pair of corresponding hex digits describes four squares, high bit first.
      for (let i = 0; i < original.length; i++) {
        const mask = parseInt(original[i], 16) ^ parseInt(changed[i], 16);
        for (let bit = 0; bit < 4; bit++) {
          squares[4 * i + bit].classList.toggle('is-changed', Boolean(mask & (8 >> bit)));
        }
      }
    }
    compare();
    demo.hidden = false;
    demo.addEventListener('change', compare);
    window.addEventListener('pageshow', compare);
  }

  const citation = byId('citation-demo');
  if (citation) {
    const start = byId('cite-start');
    const end = byId('cite-end');
    const verdict = byId('cite-verdict');
    const presets = citation.querySelectorAll('[data-end]');

    function selectRange(event) {
      // Moving an endpoint beyond the other one collapses the range to a single line.
      if (Number(start.value) > Number(end.value)) {
        if (event?.target === end) start.value = end.value;
        else end.value = start.value;
      }
      const first = Number(start.value);
      const last = Number(end.value);
      const row = byId('cite-table').querySelector(`[data-span="${first}-${last}"]`);
      const result = row.dataset.result;
      const reason = result === 'missing' ? 'absent'
        : result === 'loose' ? (first < 56 ? 'leading' : last === 57 ? 'partial' : 'trailing')
        : first === last ? 'single' : 'wide';
      for (const line of citation.querySelectorAll('[data-line]')) {
        const n = Number(line.dataset.line);
        line.classList.toggle('in-range', n >= first && n <= last);
      }
      for (const btn of presets) {
        btn.setAttribute('aria-pressed', String(first === 56 && last === Number(btn.dataset.end)));
      }
      verdict.dataset.result = result;
      verdict.querySelector('strong').textContent = row.cells[1].textContent;
      for (const p of verdict.querySelectorAll('[data-reason]')) p.hidden = p.dataset.reason !== reason;
    }
    for (const btn of presets) {
      btn.addEventListener('click', () => {
        start.value = '56';
        end.value = btn.dataset.end;
        selectRange();
      });
    }
    selectRange();
    citation.querySelector('.cite-picker').hidden = false;
    citation.addEventListener('change', selectRange);
    window.addEventListener('pageshow', selectRange);
  }

  const benchWrap = byId('benchSm3Wrap');
  const benchMap = byId('benchSm3Map');
  if (benchWrap && benchMap && benchMap.dataset.base) {
    const radios = document.querySelectorAll('input[name="bench-sm3"]');
    if (radios.length) {
      const toBits = hex => Array.from(hex, ch => parseInt(ch, 16).toString(2).padStart(4, '0')).join('');
      const base = toBits(benchMap.dataset.base);
      const cells = Array.from({ length: base.length }, () => benchMap.appendChild(document.createElement('i')));
      const paint = digest => {
        const next = toBits(digest || benchMap.dataset.base);
        for (let i = 0; i < cells.length; i++) cells[i].classList.toggle('is-changed', base[i] !== next[i]);
      };
      for (const input of radios) {
        input.addEventListener('change', () => { if (input.checked) paint(input.dataset.digest); });
        if (input.checked) paint(input.dataset.digest);
      }
      benchWrap.hidden = false;
    }
  }

  const timing = byId('timing-demo');
  if (timing) {
    const controls = byId('timing-budget');
    const note = byId('timing-budget-note');
    const buttons = controls.querySelectorAll('[data-budget]');
    function setBudget(level) {
      timing.classList.remove('budget-low', 'budget-mid', 'budget-high');
      timing.classList.add('budget-' + level);
      for (const btn of buttons) {
        btn.setAttribute('aria-pressed', String(btn.dataset.budget === level));
      }
      if (note && note.dataset[level]) note.textContent = note.dataset[level];
    }
    for (const btn of buttons) {
      btn.addEventListener('click', () => setBudget(btn.dataset.budget));
    }
    controls.hidden = false;
  }
})();
