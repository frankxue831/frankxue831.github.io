(() => {
  'use strict';

  // UTF-8, with no trailing newline. Verified with Python hashlib and OpenSSL.
  const samples = [
    { text: 'hello, frank.', digest: 'b0274131d742c50b49f66712f500c8ddb5ad43454ff5a771dcc6701d9d691576' },
    { text: 'hello, Frank.', digest: 'dd6b50464d6aeabd778c9dd691250f62efcde9a658b9cf7589661826f527ad87' }
  ];
  const copy = {
    zh: {
      kicker: '两个固定样例 · SM3', title: '改一个字母，会发生什么？',
      input: '文本', fingerprint: 'SM3 数字指纹',
      change: '改一个字母', restore: '换回原句',
      hint: '改动后的指纹中，与原结果不同的字符会被标出。',
      changed: 'f 已改为 F，数字指纹已更新。', restored: '已恢复原句和对应的数字指纹。'
    },
    en: {
      kicker: 'Two fixed examples · SM3', title: 'What changes with one letter?',
      input: 'Text', fingerprint: 'SM3 fingerprint',
      change: 'Change one letter', restore: 'Restore original',
      hint: 'Characters that differ from the original fingerprint are highlighted.',
      changed: 'Changed f to F. The fingerprint has been updated.', restored: 'The original text and its fingerprint have been restored.'
    }
  };
  let changed = false;
  let currentLanguage = 'zh';

  function textMarkup() {
    return changed ? 'hello, <mark class="crypto-note-changed-letter">F</mark>rank.' : samples[0].text;
  }
  function digestMarkup() {
    if (!changed) return samples[0].digest;
    return Array.from(samples[1].digest, (character, index) => character === samples[0].digest[index]
      ? character
      : '<span class="crypto-note-changed-digit">' + character + '</span>').join('');
  }
  function render(language) {
    currentLanguage = language === 'en' ? 'en' : 'zh';
    const text = copy[currentLanguage];
    return '<section class="crypto-note" aria-labelledby="cryptoNoteTitle" data-crypto-note-language="' + currentLanguage + '">' +
      '<p class="crypto-note-kicker">' + text.kicker + '</p>' +
      '<h3 id="cryptoNoteTitle">' + text.title + '</h3>' +
      '<div class="crypto-note-result" id="cryptoNoteResult">' +
      '<div class="crypto-note-input"><span>' + text.input + '</span><code data-crypto-note-text>' + textMarkup() + '</code></div>' +
      '<div class="crypto-note-output"><span>' + text.fingerprint + '</span><code class="crypto-note-fingerprint" data-crypto-note-digest>' + digestMarkup() + '</code></div>' +
      '</div>' +
      '<button class="crypto-note-button" type="button" data-crypto-note-toggle aria-controls="cryptoNoteResult">' + text[changed ? 'restore' : 'change'] + '</button>' +
      '<p class="crypto-note-hint">' + text.hint + '</p>' +
      '<span class="sr-only" role="status" aria-live="polite" data-crypto-note-status></span>' +
      '</section>';
  }

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-crypto-note-toggle]');
    const note = button?.closest('.crypto-note');
    if (!note) return;
    const text = copy[note.dataset.cryptoNoteLanguage] || copy[currentLanguage];
    const reader = note.closest('#readerScroll');
    const scrollTop = reader?.scrollTop;
    changed = !changed;
    note.querySelector('[data-crypto-note-text]').innerHTML = textMarkup();
    note.querySelector('[data-crypto-note-digest]').innerHTML = digestMarkup();
    button.textContent = text[changed ? 'restore' : 'change'];
    note.querySelector('[data-crypto-note-status]').textContent = text[changed ? 'changed' : 'restored'];
    // Keep the existing button node focused and the reading position unchanged.
    if (reader) reader.scrollTop = scrollTop;
  });

  window.FrankCryptoNote = Object.freeze({ render });
})();
