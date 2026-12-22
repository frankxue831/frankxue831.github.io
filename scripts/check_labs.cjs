// Run against the same local preview as check_study.cjs. Set LAB_BROWSER to webkit or firefox to switch engines.
'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4000/');
if (!['http:', 'https:'].includes(base.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) {
  throw Error('Use a local preview');
}
const engine = process.env.LAB_BROWSER || 'chromium';
if (!['chromium', 'webkit', 'firefox'].includes(engine)) throw Error('Unknown LAB_BROWSER');
const playwright = require(process.env.PLAYWRIGHT || 'playwright');

// The generated file contains the original digest followed by one digest per input bit, MSB first.
const vectors = readFileSync(join(__dirname, '../_data/sm3_flips.yml'), 'utf8').match(/\b[0-9a-f]{64}\b/g);
assert.equal(vectors.length, 25);

async function fits(page) {
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  assert(width <= page.viewportSize().width, `page overflows to ${width}px`);
}

async function fallback(page, table, rows) {
  const details = page.locator('details.lab-fallback');
  await details.locator('summary').click();
  const data = page.locator(`#${table} tr:has(td)`);
  assert.equal(await data.count(), rows);
  assert(await data.last().isVisible());
}

async function flip(page, scripts) {
  if (!scripts) return fallback(page, 'flip-table', 24);
  assert.equal(await page.locator('input[name="bit"]').count(), 24);
  const hex = async id => (await page.innerText(id)).replace(/\s/g, '').toLowerCase();
  async function checkBit(bit) {
    const input = Buffer.from('abc');
    input[bit >> 3] ^= 0x80 >> (bit % 8);
    const digest = vectors[bit + 1];
    const delta = BigInt('0x' + vectors[0]) ^ BigInt('0x' + digest);
    const changed = delta.toString(2).replace(/0/g, '').length;
    assert(await page.isChecked(`#bit-${bit}`));
    assert.equal(await hex('#flip-hex'), input.toString('hex'), `bit ${bit}`);
    assert.equal(await hex('#flip-digest'), digest, `bit ${bit}`);
    assert.equal(await page.innerText('#flip-count'), String(changed), `bit ${bit}`);
    assert.equal(await page.locator('#flip-map .is-changed').count(), changed, `bit ${bit}`);
    await fits(page);
  }
  await checkBit(2);
  assert.equal(await page.innerText('#flip-text'), 'Abc');
  await page.focus('#bit-2');
  await page.keyboard.press('ArrowRight');
  await checkBit(3);
  for (let bit = 0; bit < 24; bit++) {
    await page.click(`#bit-${bit} + label`);
    await checkBit(bit);
  }
}

async function diagnosis(page) {
  const answers = ['unreadable', 'busy', 'stopped'];
  for (const [index, correct] of answers.entries()) {
    const n = index + 1;
    await page.click(`label[for="case-${n}"]`);
    for (const answer of answers) {
      await page.click(`label[for="answer-${n}-${answer}"]`);
      const expected = answer === correct ? 'correct' : 'retry';
      const result = page.locator('.runner-correct:visible, .runner-retry:visible');
      assert.equal(await result.count(), 1, `case ${n}: ${answer}`);
      assert.equal(await result.getAttribute('data-choice'), answer);
      assert(await page.isVisible(`.runner-${expected}:visible`), `case ${n}: ${answer} should show ${expected}`);
      await fits(page);
    }
  }
}

async function citations(page, scripts) {
  if (!scripts) return fallback(page, 'cite-table', 15);
  assert(await page.isVisible('#cite-verdict'));
  // v0.2.0 verify accepts 56 and 56–58: the second standalone 2 on line 58 counts too.
  for (let start = 55; start <= 59; start++) {
    for (let end = start; end <= 59; end++) {
      await page.selectOption('#cite-start', String(start));
      await page.selectOption('#cite-end', String(end));
      const expected = start > 56 || end < 56 ? 'missing'
        : start === 56 && (end === 56 || end === 58) ? 'pass' : 'loose';
      assert.equal(await page.getAttribute('#cite-verdict', 'data-result'), expected, `lines ${start}–${end}`);
      assert.equal(await page.locator('.cite-line.in-range').count(), end - start + 1);
      assert(await page.innerText('#cite-verdict strong'));
      const reason = expected === 'missing' ? 'absent'
        : expected === 'loose' ? (start < 56 ? 'leading' : end === 57 ? 'partial' : 'trailing')
        : start === end ? 'single' : 'wide';
      const visibleReason = page.locator('#cite-verdict [data-reason]:visible');
      assert.equal(await visibleReason.count(), 1);
      assert.equal(await visibleReason.getAttribute('data-reason'), reason, `lines ${start}–${end}`);
      await fits(page);
    }
  }
}

async function timing(page, scripts) {
  await page.click('label[for="trace-control"]');
  assert(await page.isChecked('#trace-control') && await page.isVisible('#panel-control'));
  await page.click('label[for="trace-quiet"]');
  assert(await page.isChecked('#trace-quiet') && await page.isVisible('#panel-quiet'));
  await page.click('label[for="trace-leak"]');
  assert(await page.isChecked('#trace-leak') && await page.isVisible('#panel-leak'));
  if (scripts) {
    assert(await page.isVisible('#timing-budget'));
    for (const level of ['low', 'mid', 'high']) {
      await page.click(`[data-budget="${level}"]`);
      assert.equal(await page.getAttribute(`[data-budget="${level}"]`, 'aria-pressed'), 'true');
      assert(await page.locator(`#timing-demo.budget-${level}`).count() === 1);
      await fits(page);
    }
  } else {
    assert(await page.isHidden('#timing-budget'));
  }
  await fallback(page, 'timing-table', 5);
}

const labs = {
  'gm-crypto-rs/bit-flip': flip,
  'repolens-rs/memory': null, // check_study.cjs covers the notebook and replay.
  'ghrunners/diagnosis': diagnosis,
  'explainer-engine/citations': citations,
};

async function run(browser, lang, width, colorScheme) {
  const scripts = width !== 320;
  const page = await browser.newPage({
    viewport: { width, height: width === 1280 ? 720 : 844 },
    javaScriptEnabled: scripts, colorScheme, reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const url = path => new URL(`${lang === 'zh' ? 'zh/' : ''}projects/${path}/`, base).href;
  const urls = Object.keys(labs).map(url).sort();
  try {
    for (const [path, check] of Object.entries(labs)) {
      const name = `${engine} ${lang} ${width}px ${colorScheme}${scripts ? '' : ' no JS'} ${path}`;
      try {
        assert.equal((await page.goto(url(path))).status(), 200);
        // In Firefox with scripting disabled the page's fonts.ready promise never settles.
        if (scripts) await page.evaluate(() => document.fonts.ready);
        else await page.waitForLoadState('networkidle');
        const links = page.locator('.lab-nav a');
        assert.deepEqual(await links.evaluateAll(items => items.map(a => a.href).sort()), urls);
        const current = page.locator('.lab-nav a[aria-current="page"]');
        assert.equal(await current.evaluate(a => a.href), url(path));
        await fits(page);
        if (check) await check(page, scripts);
        await fits(page);
        assert.deepEqual(errors.splice(0), []);
        console.log('PASS', name);
      } catch (error) {
        console.error('FAIL', name, error.message, errors.splice(0));
        process.exitCode = 1;
      }
    }

    const timingPath = `${lang === 'zh' ? 'zh/' : ''}exhibits/timing-trace/`;
    const timingName = `${engine} ${lang} ${width}px ${colorScheme}${scripts ? '' : ' no JS'} exhibits/timing-trace`;
    try {
      assert.equal((await page.goto(new URL(timingPath, base).href)).status(), 200);
      if (scripts) await page.evaluate(() => document.fonts.ready);
      else await page.waitForLoadState('networkidle');
      await fits(page);
      await timing(page, scripts);
      await fits(page);
      assert.deepEqual(errors.splice(0), []);
      console.log('PASS', timingName);
    } catch (error) {
      console.error('FAIL', timingName, error.message, errors.splice(0));
      process.exitCode = 1;
    }

    const collectionPath = `${lang === 'zh' ? 'zh/' : ''}projects/`;
    const benchName = `${engine} ${lang} ${width}px ${colorScheme}${scripts ? '' : ' no JS'} projects#workbench`;
    try {
      assert.equal((await page.goto(new URL(collectionPath, base).href)).status(), 200);
      if (scripts) await page.evaluate(() => document.fonts.ready);
      else await page.waitForLoadState('networkidle');
      assert(await page.isVisible('#workBench'));
      if (scripts) {
        assert(await page.isVisible('#benchSm3Wrap'));
        assert.equal(await page.locator('#benchSm3Map .is-changed').count(), 115);
      } else {
        assert(await page.isHidden('#benchSm3Wrap'));
      }
      await page.click('label[for="bench-p-repolens"]');
      assert(await page.isVisible('.workbench__panel--repolens'));
      await fits(page);
      assert.deepEqual(errors.splice(0), []);
      console.log('PASS', benchName);
    } catch (error) {
      console.error('FAIL', benchName, error.message, errors.splice(0));
      process.exitCode = 1;
    }
  } finally {
    await page.context().close();
  }
}

async function main() {
  const browser = await playwright[engine].launch(engine === 'chromium' ? { executablePath: process.env.CHROME } : {});
  try {
    for (const lang of ['en', 'zh']) {
      for (const scheme of ['light', 'dark']) {
        await run(browser, lang, 1280, scheme);
        await run(browser, lang, 390, scheme);
      }
      await run(browser, lang, 320, 'light');
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
