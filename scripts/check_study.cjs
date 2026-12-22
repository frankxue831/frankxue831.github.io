// Notebook and experiment checks. With Jekyll running and Playwright available, use
// BASE_URL=http://127.0.0.1:4000/ node scripts/check_study.cjs
// PLAYWRIGHT can point to a module directory and CHROME to a browser binary.
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4000/');
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) throw Error('Use a local preview');
const read = page => page.locator('#closeup[open][data-step="read"]').waitFor();
const reduced = { reducedMotion: 'reduce' };
const firstRow = '.folio-row[data-go="1"]';
const projectLink = '[data-leaf="1"] .folio-line a';
const labs = ['repolens-rs/memory', 'gm-crypto-rs/bit-flip', 'ghrunners/diagnosis', 'explainer-engine/citations'];

async function enter(page, trigger = '#journal') {
  await page.click(trigger);
  await read(page);
  await page.mouse.move(510, 220);
}

async function chapter(page, number = 1) {
  await page.click(`.folio-row[data-go="${number}"]`);
  await page.locator('[data-leaf="0"]').waitFor({ state: 'hidden' });
  assert(await page.isVisible(`[data-leaf="${number}"]`));
}

async function narrowBook(page) {
  // Start on the desk, since opening directly on a phone skips the cover motion.
  await page.hover('#journal');
  await page.mouse.wheel(0, 1000);
  await atProgress(page, 1);
  await chapter(page, 2);
  await page.setViewportSize({ width: 640, height: 840 });
  const toggle = page.locator('[data-leaf="2"] .plate-switch');
  await toggle.click({ trial: true });
  return toggle;
}

const progress = page => page.locator('#closeup').evaluate(el => Number(el.style.getPropertyValue('--progress')));

async function atProgress(page, threshold, direction = 1) {
  await page.evaluate(([limit, sign]) => new Promise((resolve, reject) => {
    const start = performance.now();
    const desk = document.querySelector('#closeup');
    function sample() {
      const value = Number(desk.style.getPropertyValue('--progress'));
      if (sign * (value - limit) >= 0 && desk.open) return resolve();
      if (performance.now() - start > 5000) return reject(Error('trip stalled'));
      requestAnimationFrame(sample);
    }
    sample();
  }), [threshold, direction]);
}

async function wheel(page, dy) {
  await page.mouse.wheel(0, dy);
  await page.waitForTimeout(300); // Allow native scrolling and the notebook's idle timer to settle.
  return page.locator('#closeup').evaluate(el => ({
    step: el.dataset.step, open: el.open, scroll: el.scrollTop,
    focus: document.activeElement.id, selection: getSelection().toString()
  }));
}

async function closed(page) {
  await page.locator('#closeup').waitFor({ state: 'hidden' });
  await page.waitForURL(url => !url.hash);
  assert.equal(await page.locator('html.at-desk').count(), 0, 'scroll lock remained after closing');
}

// Sample the actual cabinet gradient through the padding above the label.
async function cabinetAppearance(button) {
  const png = await button.screenshot();
  return button.evaluate(async (el, bytes) => {
    const picture = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.drawImage(picture, 0, 0);
    const luminance = rgb => [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
      const v = rgb[i] / 255;
      return sum + weight * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    }, 0);
    const ink = luminance(getComputedStyle(el).color.match(/[\d.]+/g));
    const ratios = [0.25, 0.5, 0.75].map(x => {
      const paper = luminance(ctx.getImageData(picture.width * x, 1, 1, 1).data);
      return (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05);
    });
    return { contrast: Math.min(...ratios), height: el.getBoundingClientRect().height };
  }, Array.from(png));
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME, args: ['--disable-back-forward-cache']
  });
  async function test(name, run, options = {}) {
    const { failImages, ...context } = options;
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, ...context });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      if (failImages) await page.route('**/img/desk/*.webp', route => route.abort());
      await page.goto(new URL('zh/', base).href);
      await page.evaluate(() => document.fonts.ready);
      await run(page);
      assert.deepEqual(errors, []);
      console.log('PASS', name);
    } catch (error) {
      console.error('FAIL', name, error.message);
      process.exitCode = 1;
    } finally {
      await page.context().close();
    }
  }

  try {
    await test('press pauses either direction, cancel stays still, drag takes over', async page => {
      await page.click('#journal');
      await page.mouse.move(110, 350);
      for (const direction of [1, -1]) {
        // Wait for a real trip from 04, never seed an animation state.
        await atProgress(page, .5, direction);
        await page.mouse.down();
        const held = await progress(page);
        await page.mouse.move(110, 352);
        await page.waitForTimeout(300);
        assert.equal(await progress(page), held);
        await page.mouse.up();
        await page.waitForTimeout(125);
        assert((await progress(page) - held) * direction > 0, 'tap did not resume the trip');

        await page.mouse.down();
        const stopped = await progress(page);
        await page.evaluate(() => window.dispatchEvent(new Event('blur')));
        await page.mouse.up();
        await page.waitForTimeout(150);
        assert.equal(await progress(page), stopped, 'continued after interruption');
        await page.mouse.down();
        await page.mouse.move(110, 352 + direction * 8);
        await page.mouse.up();
        const reversed = await progress(page);
        assert((reversed - stopped) * direction < 0);
        await page.waitForTimeout(250);
        assert.equal(await progress(page), reversed);
        if (direction > 0) {
          await page.click('#further');
          await read(page);
          await page.click('#backout');
          await page.mouse.move(110, 350);
        }
      }
    });

    await test('holding through a cold decode keeps the first frame paused', async page => {
      let allowDecode;
      const gate = new Promise(resolve => { allowDecode = resolve; });
      await page.route('**/img/desk/*.webp', async route => {
        await gate;
        await route.continue();
      });
      await page.click('#journal');
      await page.mouse.move(110, 350);
      await page.mouse.down();
      allowDecode();
      const desk = page.locator('#closeup');
      await page.locator('#closeup[data-step="travel"]').waitFor();
      await page.waitForTimeout(150);
      assert.equal(await desk.evaluate(el => Number(el.style.getPropertyValue('--progress'))), 0);
      await page.mouse.up();
      await page.waitForTimeout(150);
      assert(await desk.evaluate(el => Number(el.style.getPropertyValue('--progress'))) > 0);
    });

    await test('page actions appear only when usable and survive slight reversals', async page => {
      const entry = page.locator(firstRow);
      const check = page.locator('#check');
      const link = page.locator(projectLink);
      await page.hover('#journal');
      await page.mouse.wheel(0, 829);
      await atProgress(page, .829);
      assert(await entry.isHidden());
      const { x, y } = await entry.evaluate(el => {
        const box = el.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      });
      await page.mouse.click(x, y);
      assert(await check.isHidden());
      await page.mouse.wheel(0, 1);
      await atProgress(page, .83);
      assert(await entry.isVisible());
      await page.mouse.click(x, y);
      await entry.waitFor({ state: 'hidden' });
      assert(await check.isVisible() && await link.isVisible());
      await check.click();
      assert(await page.isVisible('#after') && await page.isVisible('#test'));
      await page.focus('#test');
      const retreat = await wheel(page, -1);
      assert.equal(retreat.focus, 'test');
      assert(await check.isVisible() && await link.isVisible());
      await wheel(page, -5);
      assert(await check.isHidden() && await link.isHidden() && await page.isHidden('#test'));
    });

    await test('the turning sheet shields controls underneath from a second click', async page => {
      await enter(page);
      await atProgress(page, 1);
      for (const [number, selector] of [[3, '[data-case="unreadable"]'], [4, '[data-leaf="4"] .full-lab']]) {
        // Hit-test during the first frame so this also works on a slow runner.
        const covered = await page.locator(`.folio-row[data-go="${number}"]`).evaluate((row, target) => {
          row.click();
          const rect = document.querySelector(target).getBoundingClientRect();
          const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
          return !hit.closest('button, a');
        }, selector);
        assert(covered, 'can click through the sheet to ' + selector);
        await page.locator(selector).click({ trial: true });
        await page.click(`[data-leaf="${number}"] [data-go="0"]`);
        await page.locator('.lifting').waitFor({ state: 'detached' });
      }
    });

    await test('reversing a page turn restarts both faces of the sheet', async page => {
      await enter(page, '#fromNotes');
      const starts = await page.evaluate(() => {
        let previous = [];
        return [3, 1, 3].map(number => {
          document.querySelector(`.folio-tabs [data-go="${number}"]`).click();
          const faces = Array.from(document.querySelectorAll('.lifting, .laying'), el => el.getAnimations()[0]);
          const fresh = faces.filter(a => a?.playState === 'running' && !previous.includes(a));
          // Seek to the second half without racing a timer on slow machines.
          for (const animation of faces) animation.currentTime = 420;
          previous = faces;
          return fresh.length;
        });
      });
      assert.deepEqual(starts, [2, 2, 2]);
      await page.locator('.lifting, .laying').first().waitFor({ state: 'detached' });
      assert(await page.isVisible('[data-plate="3"]') && await page.isVisible('[data-leaf="3"]'));
    });

    await test('scrubbing and reopening keep keyboard focus on the visible figure control', async page => {
      const toggle = await narrowBook(page);
      await toggle.click();
      assert.equal((await wheel(page, -200)).step, 'travel');
      assert.equal((await wheel(page, 70)).step, 'read');
      assert(await toggle.evaluate(el => el === document.activeElement));
      await page.click('#further');
      await atProgress(page, 1);
      assert(await toggle.evaluate(el => el === document.activeElement));
      await page.keyboard.press('ArrowRight');
      assert(await page.isVisible('[data-leaf="3"]'));
    });

    await test('showing a figure during Back pauses closing and reclaims the notebook', async page => {
      const toggle = await narrowBook(page);
      const box = await toggle.boundingBox();
      const length = await page.evaluate(() => history.length);
      await page.goBack();
      await atProgress(page, .95, -1);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      const held = await progress(page);
      assert(held >= .83 && held < 1 && await page.isVisible('.viewing-plate [data-plate="2"]'));
      await page.waitForURL('**/#handnote');
      await page.waitForTimeout(400);
      assert.equal(await progress(page), held);
      assert.equal(await page.evaluate(() => history.length), length);
    });

    await test('cancel during Back keeps the note and its forward project entry', async page => {
      const cdp = await page.context().newCDPSession(page);
      await enter(page);
      await chapter(page);
      await page.click('#check');
      await page.click(projectLink);
      await page.waitForURL('**/projects/repolens-rs/');
      await page.goBack();
      await read(page);
      const historyList = () => cdp.send('Page.getNavigationHistory');
      const before = await historyList();
      await page.goBack();
      await atProgress(page, .55, -1);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 160, y: 325 }] });
      const held = await progress(page);
      assert(held > .35 && held <= .55);
      await page.waitForTimeout(320);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      await page.waitForTimeout(1250);
      assert.equal(await progress(page), held);
      const after = await historyList();
      assert.equal(after.currentIndex, before.currentIndex);
      assert.deepEqual(after.entries.map(e => e.url), before.entries.map(e => e.url));
      assert(await page.evaluate(() => location.hash === '#handnote' && history.state?.revised));
      await page.goBack();
      await closed(page);
      assert(await page.isVisible('#journal:focus'));
      await page.goForward();
      await read(page);
      assert(await page.isVisible('#after'));
      await page.goForward();
      await page.waitForURL('**/projects/repolens-rs/');
    }, { hasTouch: true });

    await test('blur during an unheld Back exit finishes closing without reclaiming the note', async page => {
      await enter(page);
      await page.goBack();
      await atProgress(page, .55, -1);
      await page.evaluate(() => window.dispatchEvent(new Event('blur')));
      await closed(page);
      assert(await page.evaluate(() => !location.hash && !history.state?.notebook));
      await page.goForward();
      await read(page);
    });

    for (const [number, button] of [
      [1, '#check'], [2, '#flipBit'], [3, '[data-case="unreadable"]'], [4, '[data-end="58"]']
    ]) {
      await test(`chapter ${number} saves an answer made during Back without restarting the trip`, async page => {
        await enter(page);
        await chapter(page, number);
        if (number === 1) await page.click(button); // Restore the original during Back.
        await atProgress(page, 1);
        const length = await page.evaluate(() => history.length);
        const box = await page.locator(button).boundingBox();
        const result = number === 1 ? '#before' : number === 2 ? '#deltaCount:text-is("115")' : button + '[aria-pressed="true"]';
        await page.goBack();
        await atProgress(page, .95, -1);
        if (number === 2) await page.keyboard.press('Enter');
        else await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        const held = await progress(page);
        assert(held >= .83 && held < 1 && await page.isVisible(result));
        await page.waitForURL('**/#handnote');
        await page.waitForTimeout(600);
        assert.equal(await progress(page), held);
        assert.equal(await page.evaluate(() => history.length), length);
        if (number === 1) {
          assert.equal(await page.evaluate(() => history.state.revised), false);
          await page.goBack();
          await closed(page);
          await page.goForward();
        } else {
          await page.reload();
        }
        await read(page);
        assert(await page.isVisible(result), 'answer lost after restoring notebook');
      });
    }

    await test('one coordinate click at 96% checks exactly once', async page => {
      await page.hover('#journal');
      await page.mouse.wheel(0, 960);
      await atProgress(page, .96);
      await chapter(page);
      const hit = await page.evaluate(() => {
        const button = document.querySelector('#check');
        const rect = button.getBoundingClientRect();
        const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
        window.changes = 0;
        new MutationObserver(records => window.changes += records.length)
          .observe(document.querySelector('#after'), { attributes: true, attributeFilter: ['hidden'] });
        return { x, y, id: document.elementFromPoint(x, y)?.id,
          progress: Number(document.querySelector('#closeup').style.getPropertyValue('--progress')) };
      });
      assert.equal(hit.progress, .96);
      assert.equal(hit.id, 'check');
      await page.mouse.click(hit.x, hit.y);
      assert.equal(await page.evaluate(() => window.changes), 1);
      assert(await page.isVisible('#after') && await page.isVisible('#further'));
      await page.mouse.click(hit.x, hit.y);
      assert(await page.isVisible('#before'));
    });

    await test('failed images leave native scrolling and a visible keyboard target on each page', async page => {
      await enter(page, '#fromNotes');
      const checkFocus = async number => {
        const box = await page.locator(`[data-leaf="${number}"] button:focus`).boundingBox();
        assert(box && box.y >= 0 && box.y + box.height <= page.viewportSize().height, JSON.stringify(box));
      };
      await checkFocus(1);
      const down = await wheel(page, 180);
      const up = await wheel(page, -1);
      assert(down.scroll > 0 && up.open && up.scroll < down.scroll, JSON.stringify({ down, up }));
      await page.setViewportSize({ width: 320, height: 568 });
      for (const number of [2, 3, 4]) {
        await page.keyboard.press('ArrowRight');
        await checkFocus(number);
      }
    }, { failImages: true, viewport: { width: 1280, height: 350 } });

    for (const trigger of ['#journal', '#fromNotes']) {
      await test(trigger + ' direct reading ignores a 1px reversal', async page => {
        await enter(page, trigger);
        const after = await wheel(page, -1);
        assert(after.open && after.step === 'read', JSON.stringify(after));
      }, trigger === '#journal' ? reduced : {});
    }

    await test('several short upward deltas can still exit direct reading', async page => {
      await enter(page, '#fromNotes');
      for (let i = 0; i < 4; i++) await page.mouse.wheel(0, -25);
      await closed(page);
    }, reduced);

    await test('small wheel movement keeps focus and selection', async page => {
      await enter(page);
      await chapter(page);
      await atProgress(page, 1);
      await page.focus(projectLink);
      const selected = await page.locator('#noteTitle').evaluate(el => {
        getSelection().selectAllChildren(el);
        return getSelection().toString();
      });
      assert(selected && await page.isVisible(projectLink + ':focus'));
      const after = await wheel(page, -15);
      assert(after.selection === selected && await page.isVisible(projectLink + ':focus'), JSON.stringify(after));
    });

    await test('deliberate reverse scrubs, then exits', async page => {
      await enter(page);
      assert.equal((await wheel(page, -230)).step, 'travel');
      await wheel(page, -1100);
      await closed(page);
    });

    await test('reader reflows when resizing below the minimum stage height', async page => {
      await enter(page, '#fromNotes');
      await page.setViewportSize({ width: 1280, height: 350 });
      await page.waitForTimeout(250);
      const box = await page.locator('#check').boundingBox();
      assert(box.y > 0 && box.y + box.height <= 350, JSON.stringify(box));
    }, { ...reduced, viewport: { width: 1280, height: 550 } });

    await test('the plate moves to the left page at exactly 106:100 without losing the answer', async page => {
      await enter(page, '#fromNotes');
      await page.click('.folio-tabs [data-go="4"]');
      await page.click('[data-end="58"]');
      const toggle = page.locator('[data-leaf="4"] .plate-switch');
      const label = await toggle.innerText();
      await toggle.click();
      assert.notEqual(await toggle.innerText(), label);
      assert.equal(await toggle.getAttribute('aria-pressed'), null);
      assert(await page.isVisible('.desk-ink [data-frame="58"].at-end'));
      await toggle.click();
      assert(await page.isVisible('[data-end="58"][aria-pressed="true"]'));
      await toggle.click();
      for (const width of [1060, 1061]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.locator('#turn [data-frame="58"].at-end').waitFor();
        assert(await toggle.isHidden() && await page.isVisible('[data-end="58"][aria-pressed="true"]'));
      }
    }, { ...reduced, viewport: { width: 1059, height: 1000 } });

    for (const colorScheme of ['light', 'dark']) {
      await test(colorScheme + ' cabinet contrast and target size', async page => {
        await page.click('#studyShutter');
        const result = await cabinetAppearance(page.locator('#fromCabinet'));
        assert(result.contrast >= 4.5 && result.height >= 44, JSON.stringify(result));
      }, { ...reduced, colorScheme });
    }

    await test('closing a running replay restores the opener and a stable completed frame', async page => {
      await page.click('#studyShutter');
      await page.click('#fromCabinetRelay');
      await page.click('.grok-relay__hotspot--s1');
      await page.click('[data-relay-slot="0"]');
      const rippleHidden = await page.isHidden('[data-relay-ripple]');
      await page.click('[data-relay-slot="1"]');
      await page.click('.grok-relay__hotspot--s2');
      await page.click('[data-relay-replay]');
      await page.keyboard.press('Escape');
      assert(await page.isVisible('#fromCabinetRelay:focus'));
      await page.click('#fromCabinetRelay');
      assert(await page.isVisible('[data-relay-slot="2"][aria-pressed="true"]'));
      assert(await page.isEnabled('[data-relay-replay]'));
      assert(await page.isHidden('[data-relay-ripple]'));
      await page.click('#agentRelayClose');
      assert(await page.isVisible('#fromCabinetRelay:focus'));
      assert(rippleHidden, 'manual frame selection must clear the click animation');
    });

    await test('quickly reopening a replay keeps focus in the notebook', async page => {
      await enter(page);
      await page.click('#notebookSnapshot');
      await page.evaluate(() => {
        document.getElementById('agentRelayClose').click();
        document.getElementById('notebookSnapshot').click();
      });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert(await page.isVisible('#agentRelayDialog[open]'));
      await page.keyboard.press('Escape');
      assert(await page.isVisible('#notebookSnapshot:focus'));
    }, reduced);

    await test('rapid double Escape releases the lock', async page => {
      await enter(page);
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      await closed(page);
      assert.equal(await page.locator('#journal:focus').count(), 1);
    });

    await test('same-frame reopen survives the pending history traversal', async page => {
      await enter(page);
      await chapter(page);
      await page.click('#check');
      const length = await page.evaluate(() => {
        const dialog = document.querySelector('#closeup');
        const observer = new MutationObserver(() => {
          if (dialog.open) return;
          observer.disconnect();
          document.querySelector('#journal').click();
        });
        observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
        return history.length;
      });
      await page.click('#backout');
      await read(page);
      await page.waitForURL('**/#handnote');
      assert.equal(await page.evaluate(() => history.length), length);
      assert(await page.isVisible(firstRow));
      await chapter(page);
      assert(await page.isVisible('#before'));
      await page.goBack();
      await closed(page);
    }, reduced);

    await test('native dialog close releases the lock', async page => {
      await enter(page, '#fromNotes');
      await page.locator('#closeup').evaluate(dialog => dialog.close());
      await closed(page);
    }, reduced);

    await test('Forward after closing the cabinet restores a usable focus target', async page => {
      await page.click('#studyShutter');
      await enter(page, '#fromCabinet');
      await page.keyboard.press('Escape');
      await closed(page);
      await page.click('#studyPlaque');
      await page.mouse.click(620, 200); // Remove residual plaque focus before Forward.
      await page.goForward();
      await read(page);
      await page.click('#backout');
      await closed(page);
      const focus = await page.evaluate(() => document.activeElement.closest('[inert]') ? null : document.activeElement.id);
      assert(['studyShutter', 'studyPlaque', 'fromCabinet', 'journal'].includes(focus), 'unusable focus: ' + focus);
    }, reduced);

    await test('a saved entry from the original notebook restores the RepoLens page', async page => {
      await page.evaluate(() => history.pushState({ notebook: 'journal', y: 0, revised: true }, '', '#handnote'));
      await page.reload();
      await read(page);
      assert(await page.isVisible('#after') && await page.isVisible('[data-plate="1"].checked'));
    }, reduced);

    await test('Back from project without BFCache restores the checked note once', async page => {
      await enter(page, '#fromNotes');
      await page.click('#check');
      await page.click(projectLink);
      await page.waitForURL('**/projects/repolens-rs/');
      await page.goBack();
      await read(page);
      assert(await page.isVisible('#after'), 'review state lost');
      await page.click('#backout');
      await closed(page);
      assert.equal(await page.locator('#fromNotes:focus').count(), 1);
    }, reduced);

    await test('journal still works with an empty notes section', async page => {
      await page.route('**/zh/', async route => {
        const response = await route.fetch();
        const body = (await response.text()).replace(/<section[^>]*aria-labelledby="writing-h"[^>]*>[\s\S]*?<\/section>/, '');
        await route.fulfill({ response, body });
      });
      await page.reload();
      assert.equal(await page.locator('#fromNotes').count(), 0);
      await enter(page);
      await page.click('#backout');
      await closed(page);
    }, reduced);

    for (const lang of ['en', 'zh']) {
      const root = new URL(lang === 'en' ? './' : 'zh/', base);
      const lab = new URL('projects/repolens-rs/memory/', root);
      const destinations = labs.map(path => new URL(`projects/${path}/`, root).href);
      const replay = new URL('notes/six-agents-in-the-study/', root);
      await test(lang + ' replay links and hints follow the selected frame', async page => {
        await page.goto(replay.href);
        await page.click('.grok-relay__hotspot--s1');
        const hint = page.locator('[data-relay-panel="1"] .grok-relay__whisper');
        const next = await hint.innerText();
        await page.click('[data-relay-slot="0"]');
        assert(await page.isHidden('.grok-relay__hotspot--s2'));
        assert.match(await hint.innerText(), /01/);
        await page.click('[data-relay-slot="1"]');
        assert.equal(await hint.innerText(), next);
        await page.click('.grok-relay__hotspot--s2');
        assert(await page.isVisible('[data-relay-panel="2"]'));
        await page.click('a[href="#replay-record-P05"]');
        assert.match(await page.locator('#replayCaptionTitle').innerText(), /P05.*16/);
        assert.match(await page.getAttribute('#replayFrame', 'src'), /p05-16\.webp$/);
        assert(await page.isVisible('#replayPanelInterview'));
      }, reduced);

      await test(lang + ' skip link reaches all six records without JavaScript', async page => {
        await page.goto(replay.href);
        await page.click('.grok-relay__skip');
        const summary = page.locator('.replay-fallback > summary');
        const box = await summary.boundingBox();
        assert(box && box.y >= 0 && box.y < page.viewportSize().height);
        await summary.click();
        assert.equal(await page.locator('.replay-fallback__session:visible').count(), 6);
      }, { ...reduced, viewport: { width: 320, height: 640 }, javaScriptEnabled: false });

      await test(lang + ' actions update each plate and survive navigating the book', async page => {
        await page.goto(root.href);
        await enter(page);
        const length = await page.evaluate(() => history.length);
        assert.equal(await page.locator('.folio-row:visible').count(), 4);
        assert.equal(await page.locator('[data-plate]:visible').count(), 0);
        await chapter(page);
        await page.click('#check');
        assert(await page.isVisible('[data-plate="1"] [data-legend="checked"]'));
        // WebKit returns focus to the dialog after a pointer click on a button.
        await page.focus('#closeup');
        assert(await page.isVisible('#closeup:focus'));
        await page.keyboard.press('ArrowRight');
        assert(await page.isVisible('#flipBit:focus'));
        await page.keyboard.press('Enter');
        assert.equal(await page.innerText('#flipBit'), await page.getAttribute('#flipBit', 'data-undo'));
        assert.equal(await page.getAttribute('#flipBit', 'aria-pressed'), null);
        assert.equal(await page.innerText('#deltaCount'), '115');
        assert.equal(await page.locator('.bit-grid .marked').count(), 115);
        assert.equal(await page.locator('[data-plate="2"].flipped #sm3Tracks .diff').count(), 115);
        await page.click('.folio-tabs [data-go="3"]');
        await page.click('[data-case="unreadable"]');
        assert(await page.isVisible('[data-plate="3"] [data-part="config"].selected'));
        await page.keyboard.press('ArrowRight');
        await page.click('[data-end="58"]');
        assert(await page.isVisible('[data-plate="4"] [data-frame="58"].at-end'));
        assert.deepEqual(await page.locator('.full-lab').evaluateAll(links => links.map(a => a.href)), destinations);
        await page.keyboard.press('ArrowLeft');
        await page.reload(); // Restore the other answers before opening the digest again.
        await read(page);
        assert(await page.isVisible('[data-case="unreadable"][aria-pressed="true"]'));
        await page.click('[data-leaf="3"] [data-go="0"]');
        assert(await page.isVisible(firstRow + ':focus'));
        assert.equal(await page.locator('[data-plate]:visible').count(), 0);
        await chapter(page, 2);
        assert.equal(await page.innerText('#deltaCount'), '115');
        assert.equal(await page.locator('.bit-grid .marked').count(), 115);
        assert.equal(await page.evaluate(() => history.length), length);
      }, reduced);

      await test(lang + ' notebook opens the experiment and Back preserves the revision', async page => {
        await page.goto(root.href);
        assert(await page.isVisible('#journal .study-book__caption'));
        await enter(page);
        await chapter(page);
        assert(await page.isHidden('#experiment'));
        await page.click('#check');
        await page.click('#experiment');
        await page.waitForURL(lab.href);
        assert(await page.isVisible('#run-command'));
        assert(await page.isChecked('#edited'));
        await page.goBack();
        await read(page);
        assert(await page.isVisible('#experiment') && await page.isVisible('#after'));
      }, reduced);

      await test(lang + ' the four fallback links remain available if study.js fails to load', async page => {
        await page.goto(root.href);
        const links = page.locator('.lab-nav a:visible');
        assert.equal(await links.count(), 0);
        await page.route('**/assets/js/study.js', route => route.abort());
        await page.reload();
        assert.deepEqual(await links.evaluateAll(items => items.map(a => a.href)), destinations);
      });

      await test(lang + ' all four links and the memory experiment work without scripts on a narrow screen', async page => {
        await page.goto(root.href);
        const links = page.locator('.lab-nav a:visible');
        assert.deepEqual(await links.evaluateAll(items => items.map(a => a.href)), destinations);
        await page.goto(lab.href);
        const result = page.locator('.memory-result:visible');
        for (const [id, seconds, changed] of [
          ['saved', '3600', '[]'], ['edited', '86400', '["src/auth.rs"]'], ['restored', '3600', '[]']
        ]) {
          await page.click('label[for="' + id + '"]');
          assert.equal(await result.locator('samp').innerText(), changed);
          assert.equal(await result.locator('strong').innerText(), seconds);
          assert.match(await result.innerText(), /CONFIRMED/);
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }
        assert(await page.isHidden('[data-copy-target]'));
      }, { viewport: { width: 320, height: 640 }, javaScriptEnabled: false });
    }

    await test('dark mobile experiment supports keyboard navigation and manual copy', async page => {
      await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
      await page.tap('#fromPhone');
      await read(page);
      // A non-zero default transition on visibility can leave the folio hidden in WebKit.
      assert.equal(await page.locator('#folio').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
      await page.tap(firstRow);
      await page.tap('#check');
      await page.tap('#experiment');
      await page.waitForURL('**/zh/projects/repolens-rs/memory/');
      await page.focus('#edited');
      await page.keyboard.press('ArrowLeft');
      assert(await page.isChecked('#saved') && await page.isVisible('.memory-result--saved'));
      await page.keyboard.press('ArrowRight');
      assert(await page.isChecked('#edited') && await page.isVisible('.memory-result--edited'));
      await page.click('[data-copy-target="run-command"]');
      assert.equal(await page.evaluate(() => getSelection().toString()), await page.textContent('#run-command'));
      assert(await page.innerText('.install__status'));
    }, { ...reduced, hasTouch: true, colorScheme: 'dark', viewport: { width: 390, height: 844 } });

    await test('native disclosure without JavaScript', async page => {
      await page.click('#fromNotes');
      assert.match(await page.innerText('#handnote'), /src\/auth\.rs.*3600.*86400/s);
      await page.click('#handnote[open] a[href="/zh/projects/repolens-rs/memory/"]');
      assert(await page.isVisible('#run-command'));
    }, { javaScriptEnabled: false });

    await test('pre-paint study layout matches settled frame before study.js executes', async page => {
      let releaseStudy;
      const held = new Promise(resolve => { releaseStudy = resolve; });
      await page.route('**/assets/js/study.js', async route => { await held; await route.continue(); });
      await page.addInitScript(() => {
        window.__clsShifts = [];
        new PerformanceObserver(list => {
          for (const e of list.getEntries()) {
            if (!e.hadRecentInput) window.__clsShifts.push(e.value);
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      const nav = page.goto(new URL('', base).href, { waitUntil: 'load' });
      await page.waitForSelector('#studyStage');
      await page.waitForTimeout(200);
      const before = await page.evaluate(() => ({
        headerPos: getComputedStyle(document.querySelector('.site-header')).position,
        mainTop: Math.round(document.getElementById('main').getBoundingClientRect().top),
        worldLeft: Math.round(document.getElementById('studyWorld').getBoundingClientRect().left),
        worldWidth: Math.round(document.getElementById('studyWorld').getBoundingClientRect().width),
      }));
      releaseStudy();
      await nav;
      await page.waitForTimeout(200);
      const after = await page.evaluate(() => ({
        headerPos: getComputedStyle(document.querySelector('.site-header')).position,
        mainTop: Math.round(document.getElementById('main').getBoundingClientRect().top),
        worldLeft: Math.round(document.getElementById('studyWorld').getBoundingClientRect().left),
        worldWidth: Math.round(document.getElementById('studyWorld').getBoundingClientRect().width),
        totalShift: window.__clsShifts.reduce((a, b) => a + b, 0),
      }));
      assert.equal(before.headerPos, 'fixed');
      assert.equal(before.mainTop, 0);
      assert.equal(after.mainTop, 0);
      assert(Math.abs(before.worldLeft - after.worldLeft) <= 1, `worldLeft drifted: ${before.worldLeft} -> ${after.worldLeft}`);
      assert(Math.abs(before.worldWidth - after.worldWidth) <= 1, `worldWidth drifted: ${before.worldWidth} -> ${after.worldWidth}`);
      assert(after.totalShift < 0.01, `unexpected layout shift: ${after.totalShift}`);
    }, { viewport: { width: 1350, height: 940 } });

    await test('theme-aware study preload requests only the active scene', async page => {
      const checkScene = async (colorScheme, storedTheme, expected, forbidden) => {
        const ctx = await browser.newContext({ viewport: { width: 412, height: 823 }, colorScheme });
        const p = await ctx.newPage();
        const requested = [];
        p.on('request', req => {
          if (req.url().includes('/assets/img/study-')) requested.push(new URL(req.url()).pathname);
        });
        if (storedTheme) {
          await p.addInitScript(t => { localStorage.setItem('frankxue.theme', t); }, storedTheme);
        }
        await p.goto(new URL('', base).href, { waitUntil: 'networkidle' });
        const preloadHref = await p.evaluate(() => {
          const el = document.querySelector('link[rel="preload"][as="image"]');
          return el ? { href: el.getAttribute('href'), fp: el.fetchPriority } : null;
        });
        await ctx.close();
        assert.deepEqual(preloadHref, { href: expected, fp: 'high' });
        assert(requested.includes(expected), `missing ${expected} in ${requested}`);
        assert(!requested.includes(forbidden), `unexpectedly requested ${forbidden} in ${requested}`);
      };
      await checkScene('light', null, '/assets/img/study-day.webp', '/assets/img/study-night.webp');
      await checkScene('dark', null, '/assets/img/study-night.webp', '/assets/img/study-day.webp');
      await checkScene('light', 'dark', '/assets/img/study-night.webp', '/assets/img/study-day.webp');
    });

    await test('delayed study.js hides closed archive from focus and replays early cabinet click/key', async page => {
      for (const trigger of ['click', 'Enter', 'Space']) {
        const ctx = await browser.newContext({ viewport: { width: 1350, height: 940 } });
        const p = await ctx.newPage();
        let releaseStudy;
        const held = new Promise(resolve => { releaseStudy = resolve; });
        await p.route('**/assets/js/study.js', async route => { await held; await route.continue(); });
        const nav = p.goto(new URL('', base).href, { waitUntil: 'load' });
        await p.waitForSelector('#studyShutter');
        await p.waitForTimeout(150);
        const archiveVis = await p.locator('#studyArchive').evaluate(el => getComputedStyle(el).visibility);
        assert.equal(archiveVis, 'hidden', 'closed archive must be non-focusable while study.js is pending');
        if (trigger === 'click') {
          await p.click('#studyShutter');
        } else {
          await p.focus('#studyShutter');
          await p.keyboard.press(trigger);
        }
        assert.equal(await p.evaluate(() => document.documentElement.getAttribute('data-study-open')), '1');
        releaseStudy();
        await nav;
        await p.waitForTimeout(200);
        const state = await p.evaluate(() => ({
          isOpen: document.getElementById('studyCabinet').classList.contains('is-open'),
          inert: document.getElementById('studyArchive').inert,
          focusedFirst: document.activeElement === document.querySelector('#studyArchive a'),
        }));
        await ctx.close();
        assert.equal(state.isOpen, true, `${trigger}: cabinet did not open`);
        assert.equal(state.inert, false, `${trigger}: archive remained inert`);
        assert.equal(state.focusedFirst, true, `${trigger}: focus did not land on first archive link`);
      }
    });

    await test('study.js arriving after 3s watchdog stays stably in flow fallback', async page => {
      let releaseStudy;
      const held = new Promise(resolve => { releaseStudy = resolve; });
      await page.route('**/assets/js/study.js', async route => { await held; await route.continue(); });
      const nav = page.goto(new URL('', base).href, { waitUntil: 'load' });
      await page.waitForSelector('#studyStage');
      await page.waitForTimeout(3300);
      const afterTimeout = await page.evaluate(() => ({
        timedOut: document.documentElement.getAttribute('data-study-timed-out'),
        htmlHasStudy: document.documentElement.classList.contains('has-study'),
        bodyHasStudy: document.body.classList.contains('has-study'),
      }));
      assert.equal(afterTimeout.timedOut, 'true');
      assert.equal(afterTimeout.htmlHasStudy, false);
      assert.equal(afterTimeout.bodyHasStudy, false);
      releaseStudy();
      await nav;
      await page.waitForTimeout(250);
      const afterLateLoad = await page.evaluate(() => ({
        htmlHasStudy: document.documentElement.classList.contains('has-study'),
        bodyHasStudy: document.body.classList.contains('has-study'),
        shutterDisplay: getComputedStyle(document.getElementById('studyShutter')).display,
      }));
      assert.equal(afterLateLoad.htmlHasStudy, false, 'late study.js must not re-enable enhanced layout after timeout');
      assert.equal(afterLateLoad.bodyHasStudy, false);
      assert.equal(afterLateLoad.shutterDisplay, 'none');
    }, { viewport: { width: 1350, height: 940 } });

    await test('container-width crop breakpoint matches study.js around 700px with scrollbar', async page => {
      for (const vpWidth of [700, 710, 720]) {
        const ctx = await browser.newContext({ viewport: { width: vpWidth, height: 720 } });
        const p = await ctx.newPage();
        // Force a 15px gutter on #studyStage at 710px to emulate classic scrollbar reducing clientWidth to 695px
        let releaseStudy;
        const held = new Promise(resolve => { releaseStudy = resolve; });
        await p.route('**/assets/js/study.js', async route => { await held; await route.continue(); });
        const nav = p.goto(new URL('', base).href, { waitUntil: 'load' });
        await p.waitForSelector('#studyStage');
        if (vpWidth === 710) {
          await p.evaluate(() => { document.getElementById('studyStage').style.width = '695px'; });
        } else if (vpWidth === 720) {
          await p.evaluate(() => { document.getElementById('studyStage').style.width = '700.75px'; });
        }
        await p.waitForTimeout(150);
        const before = await p.evaluate(() => ({
          stageW: document.getElementById('studyStage').clientWidth,
          worldLeft: Math.round(document.getElementById('studyWorld').getBoundingClientRect().left),
          worldWidth: Math.round(document.getElementById('studyWorld').getBoundingClientRect().width),
        }));
        releaseStudy();
        await nav;
        await p.waitForTimeout(150);
        const after = await p.evaluate(() => ({
          stageW: document.getElementById('studyStage').clientWidth,
          worldLeft: Math.round(document.getElementById('studyWorld').getBoundingClientRect().left),
          worldWidth: Math.round(document.getElementById('studyWorld').getBoundingClientRect().width),
        }));
        await ctx.close();
        assert(Math.abs(before.worldLeft - after.worldLeft) <= 1,
          `vp=${vpWidth} (stageW=${before.stageW}): worldLeft drifted ${before.worldLeft} -> ${after.worldLeft}`);
        assert(Math.abs(before.worldWidth - after.worldWidth) <= 1,
          `vp=${vpWidth} (stageW=${before.stageW}): worldWidth drifted ${before.worldWidth} -> ${after.worldWidth}`);
      }
    });

    await test('cropped wide/short viewports reserve #fromPhone before study.js runs', async page => {
      for (const vp of [{ width: 768, height: 1024 }, { width: 1280, height: 420 }]) {
        const ctx = await browser.newContext({ viewport: vp });
        const p = await ctx.newPage();
        let releaseStudy;
        const held = new Promise(resolve => { releaseStudy = resolve; });
        await p.route('**/assets/js/study.js', async route => { await held; await route.continue(); });
        const nav = p.goto(new URL('', base).href, { waitUntil: 'load' });
        await p.waitForSelector('#studyEpigraph');
        await p.waitForTimeout(150);
        const before = await p.evaluate(() => ({
          hasPhoneClass: document.documentElement.classList.contains('has-study-phone'),
          epigraphTop: Math.round(document.getElementById('studyEpigraph').getBoundingClientRect().top),
        }));
        releaseStudy();
        await nav;
        await p.waitForTimeout(150);
        const after = await p.evaluate(() => ({
          phoneHidden: document.getElementById('fromPhone').hidden,
          epigraphTop: Math.round(document.getElementById('studyEpigraph').getBoundingClientRect().top),
        }));
        await ctx.close();
        assert.equal(before.hasPhoneClass, true, `${vp.width}x${vp.height}: missing has-study-phone`);
        assert.equal(after.phoneHidden, false, `${vp.width}x${vp.height}: expected #fromPhone visible`);
        assert(Math.abs(before.epigraphTop - after.epigraphTop) <= 1,
          `${vp.width}x${vp.height}: HUD epigraph shifted ${before.epigraphTop} -> ${after.epigraphTop}`);
      }
    });

    await test('early #studyPlaque toggle cancels queued open before study.js runs', async page => {
      let releaseStudy;
      const held = new Promise(resolve => { releaseStudy = resolve; });
      await page.route('**/assets/js/study.js', async route => { await held; await route.continue(); });
      const nav = page.goto(new URL('', base).href, { waitUntil: 'load' });
      await page.waitForSelector('#studyPlaque');
      await page.waitForTimeout(150);
      await page.click('#studyPlaque');
      assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-study-open')), '1');
      await page.click('#studyPlaque');
      assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-study-open')), null);
      releaseStudy();
      await nav;
      await page.waitForTimeout(150);
      const state = await page.evaluate(() => ({
        isOpen: document.getElementById('studyCabinet').classList.contains('is-open'),
        inert: document.getElementById('studyArchive').inert,
      }));
      assert.equal(state.isOpen, false, 'double plaque toggle should leave cabinet closed');
      assert.equal(state.inert, true, 'closed archive should remain inert');
    }, { viewport: { width: 1350, height: 940 } });
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
