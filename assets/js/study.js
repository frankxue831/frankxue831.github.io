/* Home page Mountain Study stage — progressive enhancement.
   Keeps the walnut cabinet coordinate-locked to the 1672x941 scene,
   wires cabinet open/close + keyboard/ARIA state, decodes the alternate
   day/night scene on demand for a zero-flash crossfade, and transitions
   the header overlay once the visitor scrolls into the overview sections. */
(() => {
  'use strict';
  const stage = document.getElementById('studyStage');
  if (!stage || !('inert' in HTMLElement.prototype) ||
      document.documentElement.getAttribute('data-study-timed-out') === 'true') return;

  const world = document.getElementById('studyWorld');
  const cabinet = document.getElementById('studyCabinet');
  const archive = document.getElementById('studyArchive');
  const shutter = document.getElementById('studyShutter');
  const plaque = document.getElementById('studyPlaque');
  const plaqueText = document.getElementById('studyPlaqueText');
  const epigraph = document.getElementById('studyEpigraph');
  const statusEl = document.getElementById('studyStatus');
  const dayImg = document.getElementById('studyDay');
  const nightImg = document.getElementById('studyNight');
  const lampBtn = document.getElementById('studyLamp');
  const lampHint = document.getElementById('studyLampHint');
  if (!world || !cabinet || !archive || !shutter || !plaque || !plaqueText || !epigraph) return;

  let isOpen = false;
  let discovered = false;
  let resizeFrame = 0;

  const fitScene = () => {
    const width = stage.getBoundingClientRect().width || stage.clientWidth || window.innerWidth;
    const height = stage.clientHeight || window.innerHeight;
    const scale = Math.min(Math.max(width / 1672, height / 941), (width - 48) / (1672 * 0.208));
    const worldW = 1672 * scale;
    const worldH = 941 * scale;
    const desiredLeft = width < 701 ? width / 2 - worldW * 0.822 : (width - worldW) / 2;
    const left = Math.min(Math.max(desiredLeft, 24 - worldW * 0.719), width - 24 - worldW * 0.927);
    world.style.width = worldW + 'px';
    world.style.height = worldH + 'px';
    world.style.left = left + 'px';
    world.style.top = (height - worldH) / 2 + 'px';
    stage.dispatchEvent(new Event('studyfit'));
  };

  const scheduleFit = () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      fitScene();
    });
  };

  const setOpen = (open, moveFocus, silent) => {
    isOpen = open;
    if (open) discovered = true;
    cabinet.classList.toggle('is-open', open);
    cabinet.classList.toggle('awaiting-discovery', !discovered && !open);
    stage.classList.toggle('is-cabinet-open', open);

    archive.inert = !open;
    shutter.inert = open;
    shutter.tabIndex = open ? -1 : 0;
    shutter.setAttribute('aria-expanded', String(open));
    plaque.setAttribute('aria-expanded', String(open));
    plaqueText.textContent = open ? plaque.dataset.closeLabel : plaque.dataset.openLabel;

    epigraph.textContent = open ? epigraph.dataset.openText : epigraph.dataset.closedText;

    if (!silent && statusEl) {
      statusEl.textContent = open ? statusEl.dataset.opened : statusEl.dataset.closed;
    }
    if (moveFocus) {
      const target = open ? archive.querySelector('a') : shutter;
      if (target) {
        target.focus({ preventScroll: true });
        if (open) {
          try { target.scrollIntoView({ block: 'nearest', behavior: 'instant' }); }
          catch (_) { target.scrollIntoView({ block: 'nearest' }); }
        }
      }
    }
  };

  shutter.addEventListener('click', () => setOpen(true, true, false));
  plaque.addEventListener('click', () => setOpen(!isOpen, true, false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen && cabinet.contains(document.activeElement)) {
      event.preventDefault();
      setOpen(false, true, false);
    }
  });

  // Load only the initial scene on first paint; decode the alternate scene on
  // the first theme flip so the room crossfades without a dark flash.
  let currentDark = document.documentElement.getAttribute('data-theme') === 'dark';
  let switchToken = 0;
  let altDecoded = false;
  stage.classList.toggle('is-night', currentDark);

  const syncSceneAria = (isDark) => {
    if (dayImg) dayImg.setAttribute('aria-hidden', String(isDark));
    if (nightImg) nightImg.setAttribute('aria-hidden', String(!isDark));
    if (lampBtn) {
      lampBtn.setAttribute('aria-label', isDark ? lampBtn.dataset.ariaDay : lampBtn.dataset.ariaNight);
      if (lampHint) lampHint.textContent = isDark ? lampBtn.dataset.labelDay : lampBtn.dataset.labelNight;
    }
  };
  syncSceneAria(currentDark);
  if (lampBtn) {
    lampBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      window.dispatchEvent(new CustomEvent('frankxue:set-theme', { detail: next }));
    });
  }

  const decodeScene = (url, done) => {
    if (!url) { done(); return; }
    const img = new Image();
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().then(done, done);
    } else {
      img.onload = done;
      img.onerror = done;
    }
  };

  if ('MutationObserver' in window && dayImg && nightImg) {
    new MutationObserver(() => {
      const nextDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (nextDark === currentDark) return;
      const prevDark = currentDark;
      currentDark = nextDark;
      const token = ++switchToken;
      syncSceneAria(nextDark);

      if (altDecoded) {
        stage.classList.toggle('is-night', nextDark);
        return;
      }

      stage.classList.toggle('is-night', prevDark);
      stage.classList.add('has-both-scenes');
      const targetUrl = (nextDark ? nightImg : dayImg).dataset.src;
      decodeScene(targetUrl, () => {
        altDecoded = true;
        if (token !== switchToken) return;
        requestAnimationFrame(() => {
          if (token === switchToken) stage.classList.toggle('is-night', nextDark);
        });
      });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      document.body.classList.toggle('study-scrolled', !entries[0].isIntersecting);
    }, { rootMargin: '-96px 0px 0px 0px', threshold: 0 }).observe(stage);
  } else {
    const onScroll = () => {
      document.body.classList.toggle('study-scrolled', stage.getBoundingClientRect().bottom < 96);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // The dialog still follows the viewport below the stage's minimum height.
  window.addEventListener('resize', scheduleFit);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleFit).observe(stage);

  const openNow = document.documentElement.getAttribute('data-study-open') === '1';
  document.documentElement.removeAttribute('data-study-open');
  document.documentElement.classList.add('has-study');
  document.documentElement.setAttribute('data-study-ready', 'true');
  document.body.classList.add('has-study');
  setOpen(openNow, openNow, true);
  fitScene();
})();

/* A single reversible path from the study to the notebook. Its input clock
   is independent of the camera, so stopping never changes the composition. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const desk = byId('closeup');
  if (!desk?.showModal || !document.body.classList.contains('has-study')) return;

  const root = document.documentElement;
  const stage = byId('studyStage');
  const world = byId('studyWorld');
  const journal = byId('journal');
  const phone = byId('fromPhone');
  const notes = byId('fromNotes');
  const cabExplainer = byId('fromCabinetExplainer');
  const entries = [journal, byId('fromCabinet'), cabExplainer, phone, notes].filter(Boolean);
  const snapPhoto = byId('notebookSnapshot');
  const snapNarrow = byId('notebookSnapshotNarrow');
  const ink = desk.querySelector('.desk-ink');
  const loading = desk.querySelector('[role="status"]');
  const further = byId('further');
  const approachLabel = further.textContent;
  const back = byId('backout');
  const check = byId('check');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = t => Math.max(0, Math.min(t, 1));
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(start, end, t) {
    const u = clamp((t - start) / (end - start));
    return u * u * (3 - 2 * u);
  }

  let size, session, images, drag;
  let traversal = null;
  let progress = 0, target = 0, automatic = false;
  let frame = 0, previous = 0, settle = 0, wheelUntil = 0;

  function measure() {
    // fitScene writes fractional CSS pixels. offsetLeft/Width round before zoom.
    const x = parseFloat(world.style.left), y = parseFloat(world.style.top);
    const scale = parseFloat(world.style.width) / 1672;
    const left = x + 525 * scale;
    const top = y + 640 * scale;
    const cropped = left < Math.max(110, scale * 100) || top > innerHeight - 70;
    journal.hidden = cropped;
    phone.hidden = !cropped;
    size = { scale, left, top, x, y, w: desk.clientWidth, h: desk.clientHeight };
  }

  // A plane is defined by its origin and two unit vectors in homogeneous
  // screen coordinates. Keeping W lets the browser interpolate perspective
  // across the whole leaf, including the text and clickable areas.
  function plane(id, map) {
    const a = map(0, 0), b = map(1, 0), c = map(0, 1);
    const matrix = [
      b[0] - a[0], b[1] - a[1], 0, b[2] - a[2],
      c[0] - a[0], c[1] - a[1], 0, c[2] - a[2],
      0, 0, 1, 0, a[0], a[1], 0, a[2]
    ];
    byId(id).style.transform = 'matrix3d(' + matrix.join(',') + ')';
  }

  // A cutout starts exactly over its original pixels, then moves into the foreground.
  function cutout(id, x, y, scale, opacity) {
    const style = byId(id).style;
    style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
    style.opacity = opacity;
  }

  function draw(t) {
    const { w, h, left, top, scale } = size;
    const narrow = !spread.matches;
    const dolly = ease(0, .49, t);
    const lookDown = ease(.355, .625, t);
    const open = ease(.66, 1, t);

    // Keep the real study (including its current crop and cabinet state)
    // behind the desk. Distant scenery slows before the foreground.
    const zoom = 1 + 2.52 * dolly;
    const z = scale * zoom;
    const focusX = mix(left, w * .475, ease(.015, .445, t));
    const focusY = mix(top, h * .57, dolly);
    const dx = focusX - size.x - 525 * z;
    // Keep the original lamp and the distant scenery in one photograph.
    const pan = (focusY - 55 * z + .27 * h) * ease(.36, .622, t);
    const dy = focusY - size.y - 640 * z - pan;
    world.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + zoom + ')';
    document.body.style.setProperty('--room-ui', 1 - ease(0, .12, t));
    journal.style.setProperty('--bookmark', 1 - ease(.09, .24, t));

    // The back of the desk slopes up to the right in the room. As the view
    // pitches, raise that edge above the props before sliding them apart.
    const rise = ease(.32, .43, t);
    const slope = -.067 * (1 - rise);
    const edge = focusY - mix(16, 55, rise) * z - pan;
    // In taller windows the room crop starts the notebook farther left.
    const woodW = mix(Math.max(w * 1.28, h * 1.7), Math.max(w * 1.52, h * 2.34), lookDown);
    const woodH = h * (.92 + .64 * lookDown);
    const wood = byId('wood').style;
    wood.transform = 'translate3d(' + (focusX - woodW / 2) + 'px,' +
      (edge - slope * woodW / 2) + 'px,0) skewY(' + Math.atan(slope) +
      'rad) scale(' + woodW / 2300 + ',' + woodH / 1120 + ')';
    wood.opacity = ease(.255, .326, t);
    // Reflected sky gives way to desk light as the camera looks down.
    desk.style.setProperty('--sky', 1 - ease(.313, .529, t));

    const pass = ease(.327, .53, t);
    const clear = ease(.411, .596, t);
    const x = focusX - 525 * z, y = focusY - 640 * z;
    const solid = ease(.18, .23, t);
    cutout('apron', x + .16 * w * pass, y + .57 * h * pass,
      z, solid * (1 - ease(.5, .54, t)));
    cutout('books', x - .29 * w * clear, y - pan - .26 * h * clear, z, solid);
    cutout('mug', x + .5 * w * clear, y - pan + .12 * h * clear, z, solid);

    // The sheet is 1536 × 1024. Use its centre seam as the common axis for
    // both faces. Transfer the weight towards that seam as the book opens.
    const fit = narrow ? Math.min(w / 704, (h - 80) / 950) : Math.min(h * .882 / 949, w * .94 / 1430);
    // The painted spine runs from (459,633) to (532,642) in the room.
    // Match its angle, height and corner before pitching down over the cover.
    // In source pixels: 940 * .11015 * sin(.7822) ≈ 73 along X.
    // The seam origin is 512/940 of the way from the first endpoint.
    const bookScale = mix(.11015 * z, fit, ease(.344, .618, t));
    const pitch = mix(.1236, Math.PI / 2, lookDown);
    const yaw = mix(-.7822, 0, lookDown);
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const tilt = Math.sin(pitch), depth = Math.cos(pitch);
    // Leave room for the moving cover, then hold the entire right leaf
    // still before the cover goes edge-on at .83. A quintic stop brings
    // both lateral velocity and acceleration to zero at the join.
    const u = clamp((t - .515) / (.805 - .515));
    const center = u * u * u * (10 + u * (6 * u - 15));
    const offset = narrow ? 355 * fit : .073 * w * (1 - center);
    const ox = mix(focusX - 26.24 * z, w * .5 - offset, lookDown);
    const oy = mix(focusY - 2.1 * z, h * .535, lookDown);
    const distance = Math.max(mix(2.65, 5.4, lookDown) * h, w * 1.4);
    // The room painting shows a taller page block than the overhead artwork.
    const thickness = mix(2.85, 1, lookDown);
    // The painted spine is parallel-projected. Introduce perspective only
    // once its two endpoints have been fully handed to the near plane.
    const perspective = ease(.34, .54, t) / distance;
    const project = (u, v, lift) => {
      const x = bookScale * (u * cos - v * sin);
      const y = bookScale * (u * sin + v * cos);
      const height = bookScale * lift * thickness;
      const d = 1 - (depth * y + tilt * height) * perspective;
      return [ox * d + x, oy * d + y * tilt - height * depth, d];
    };
    const angle = Math.PI * open;
    const horizontal = Math.cos(angle), vertical = Math.sin(angle);
    // The cloth spine and gilt fore-edge meet at the same corner. Their
    // projected height naturally tends to zero on the overhead view.
    plane('board', (x, y) => project(x, y - 512, -42));
    plane('binding', (x, y) => project(0, y - 512, -x));
    plane('leaves', (x, y) => project(x, 428, -y));
    // The reverse artwork includes its own 16 px leather edge.
    const radius = 768 - 16 * ease(.48, .52, open);
    plane('rim', (x, y) => project(radius * horizontal - x * vertical, y - 512,
      radius * vertical + x * horizontal));
    plane('folio', (x, y) => project(x - 768, y - 512, 0));
    plane('cover', (x, y) => project(x * horizontal, y - 512, x * vertical));
    plane('turn', (x, y) => project((768 - x) * horizontal, y - 512, (768 - x) * vertical));

    // Change sides edge-on, never crossfade the page through the leather.
    const opacity = ease(.257, .313, t);
    byId('board').style.opacity = opacity;
    byId('leaves').style.opacity = byId('binding').style.opacity = opacity * (1 - ease(.6, .93, lookDown));
    byId('rim').style.opacity = ease(.01, .25, open) * (1 - ease(.50, .60, open));
    byId('cover').style.opacity = horizontal > 0 ? opacity : 0;
    byId('turn').style.opacity = horizontal <= 0 ? opacity : 0;
    byId('folio').style.opacity = ease(.355, .49, t);
    byId('folio').style.setProperty('--shade', 1 - ease(.08, .69, open));
    byId('turn').style.setProperty('--shade', 1 - ease(.46, 1, open));
  }

  function render() {
    // The right leaf is clear before the left one lands. Keep the page
    // active through small reversals, until the lid reaches the spine.
    const reading = progress >= (desk.dataset.step === 'read' ? .825 : .83);
    const step = reading ? 'read' : 'travel';
    desk.style.setProperty('--progress', progress);
    if (!desk.classList.contains('plain')) draw(progress);
    const hideFurther = progress === 1 || (reading && automatic);
    const moveFocus = hideFurther && document.activeElement === further;
    if (further.hidden !== hideFurther) further.hidden = hideFurther;
    if (desk.dataset.step !== step) {
      desk.dataset.step = step;
      ink.inert = !reading;
      further.textContent = reading ? further.dataset.unfold : approachLabel;
      if (reading) focusPage();
      else back.focus({ preventScroll: true });
    } else if (moveFocus) focusPage();
  }

  function schedule() {
    if (!frame && session?.ready && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min(50, Math.max(1, now - (previous || now - 16)));
    previous = now;
    if (automatic) {
      // Time is linear here. Each physical movement has its own velocity curve.
      progress = clamp(progress + (target === 1 ? dt / 3000 : -dt / 2350));
    } else {
      progress = drag ? target : mix(progress, target, 1 - Math.exp(-dt / 28));
      if (Math.abs(target - progress) < .0005) progress = target;
    }
    if (!progress && !target && !drag) return finish();
    render();
    if (progress !== target) schedule();
    else previous = 0;
  }

  function ownEntry() {
    session.history = true;
    session.entryIndex = window.navigation?.currentEntry?.index;
    session.distance = 0;
  }

  function remember() {
    if (traversal || session.history === null) return;
    // Reuse the note entry so a later project stays reachable via Forward.
    if (session.distance) {
      traversal = 'reclaim';
      history.go(session.distance);
      return;
    }
    const state = { notebook: session.origin.id, y: session.y, leaf, answers, revised: byId('before').hidden };
    try {
      if (session.history) history.replaceState(state, '', '#handnote');
      else history.pushState(state, '', '#handnote');
      ownEntry();
    } catch (_) {
      // A failed replace still leaves our previous entry to consume on close.
      if (!session.history) session.history = null;
    }
  }

  function leaveNote() {
    traversal = 'close';
    history.back();
  }

  function aim(value) {
    target = clamp(value);
    // A new trip or a reversal during Back needs exactly one entry.
    if (target && !session.history) remember();
    desk.style.setProperty('--target', target);
    schedule();
  }

  function release() {
    const id = drag?.id;
    drag = null;
    if (id != null && desk.hasPointerCapture(id)) desk.releasePointerCapture(id);
  }

  function play(end) {
    if (!session) return;
    if (!end && byId('agentRelayDialog')?.open) {
      window.dispatchEvent(new CustomEvent('frankxue:close-relay', { detail: { silentFocus: true } }));
    }
    clearTimeout(settle);
    release();
    automatic = true;
    if (!end && (!progress || session.direct || reduced.matches)) return finish();
    if (session.direct || reduced.matches) progress = end;
    aim(end);
  }

  function settleEdge() {
    clearTimeout(settle);
    if (target > .035 && target < .965) return;
    settle = setTimeout(() => {
      if (session && !drag) play(Math.round(target));
    }, 130);
  }

  function move(delta) {
    if (session.direct || reduced.matches) return play(delta > 0 ? 1 : 0);
    clearTimeout(settle);
    // Discard any unpainted momentum on reversal or takeover.
    const base = automatic || (target - progress) * delta < 0 ? progress : target;
    automatic = false;
    aim(base + delta);
    if (!drag) settleEdge();
  }

  function loadDesk() {
    if (!images) {
      images = Promise.all(Array.from(desk.querySelectorAll('img[data-src]'), img => {
        img.src = img.dataset.src;
        return img.decode();
      })).catch(() => {
        images = null;
        return false;
      });
    }
    return images;
  }

  function start(origin, restore) {
    const y = restore?.y ?? window.scrollY;
    const current = {
      origin, y, ready: false,
      direct: origin === notes || origin === phone || journal.hidden || y > 4,
      stroke: 0, strokeUntil: 0, history: !!restore
    };
    session = current;
    const scene = byId(stage.classList.contains('is-night') ? 'studyNight' : 'studyDay');
    desk.style.setProperty('--room-scene', getComputedStyle(scene).backgroundImage);
    document.body.style.setProperty('--room-ui', 1);
    root.classList.add('at-desk');
    openBook(origin, restore);
    if (restore) window.scrollTo(0, y);
    desk.hidden = false;
    desk.dataset.step = 'loading';
    desk.style.setProperty('--progress', 0);
    ink.inert = true;
    further.hidden = true;
    desk.classList.toggle('by-pointer', !restore && !origin.matches(':focus-visible'));
    desk.showModal();
    measure();
    current.wait = setTimeout(() => { loading.hidden = false; }, 220);
    loadDesk().then(result => {
      if (session !== current || !desk.open) return;
      clearTimeout(current.wait);
      loading.hidden = true;
      if (!result) {
        release();
        desk.classList.add('plain');
        syncSnapshot();
        current.direct = true;
      }
      current.ready = true;
      if (current.direct || reduced.matches || restore) progress = target = 1;
      if (progress) {
        desk.style.setProperty('--target', target);
        render();
      } else schedule();
    });
  }

  function finish() {
    if (!session) return;
    if (byId('agentRelayDialog')?.open) {
      window.dispatchEvent(new CustomEvent('frankxue:close-relay', { detail: { silentFocus: true } }));
    }
    const old = session;
    finishFold?.();
    session = null;
    cancelAnimationFrame(frame);
    clearTimeout(settle);
    clearTimeout(old.wait);
    release();
    previous = progress = target = frame = 0;
    if (desk.open) desk.close();
    desk.hidden = loading.hidden = true;
    desk.dataset.step = 'closed';
    desk.style.setProperty('--progress', 0);
    desk.style.setProperty('--target', 0);
    desk.classList.remove('plain');
    syncSnapshot();
    document.body.style.removeProperty('--room-ui');
    journal.style.removeProperty('--bookmark');
    world.style.removeProperty('transform');
    wheelUntil = performance.now() + 160;
    window.scrollTo(0, old.y); // at-desk still enforces scroll-behavior: auto.
    root.classList.remove('at-desk');
    if (old.history && history.state?.notebook) leaveNote();
    let focus = old.origin;
    if (focus.closest('[inert]')) focus = byId('studyShutter');
    if (focus.hidden) focus = phone.hidden ? journal : phone;
    focus.focus({ preventScroll: true });
  }

  for (const entry of entries) {
    entry.addEventListener('click', e => {
      e.preventDefault();
      if (session) return;
      start(entry);
      play(1);
    });
  }
  further.addEventListener('click', () => play(1));
  back.addEventListener('click', () => play(0));
  desk.addEventListener('keydown', event => {
    if (byId('agentRelayDialog')?.open) return;
    desk.classList.remove('by-pointer');
    // In WebKit a pointer click on a button can return focus to the dialog.
    if (desk.dataset.step !== 'read' || event.defaultPrevented) return;
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    turnTo(leaf + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  desk.addEventListener('cancel', e => {
    e.preventDefault();
    play(0);
  });
  desk.addEventListener('close', () => {
    // Native dismissal can bypass cancel. Ignore queued closes after a reopen.
    if (!desk.open) finish();
  });

  function restoreNote(state) {
    const origin = entries.find(entry => entry.id === state?.notebook);
    if (!origin) return false;
    if (!session) start(origin, state);
    ownEntry();
    play(1);
    return true;
  }
  window.addEventListener('pageshow', () => {
    // Back from a project can load a fresh document at the notebook entry.
    if (!session) restoreNote(history.state);
  });
  window.addEventListener('popstate', e => {
    const action = traversal;
    traversal = null;
    if (action === 'reclaim' && e.state?.notebook) {
      // Answers can change while history.go is pending. Replace the reclaimed
      // entry with the whole live book, preserving Forward and the camera.
      if (!session) return leaveNote();
      ownEntry();
      remember();
    } else if (action === 'close') {
      // A click can reopen the book while our own history.back() is in flight.
      if (session && target) remember();
    } else if (!restoreNote(e.state) && session) {
      session.history = false;
      // Back can pass several same-page anchors. On older browsers count
      // individual Back events when no navigation index is available.
      const distance = session.entryIndex - window.navigation?.currentEntry?.index;
      session.distance = distance || (session.distance || 0) + 1;
      play(0);
    }
  });

  window.addEventListener('wheel', e => {
    if (byId('agentRelayDialog')?.open || byId('cipherFolio')?.open) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    if (!session) {
      if (performance.now() < wheelUntil) {
        if (e.deltaY < 0 || journal.contains(e.target)) e.preventDefault();
        if (e.deltaY < 0) wheelUntil = performance.now() + 100;
        return;
      }
      if (!journal.contains(e.target) || e.deltaY < 0 || scrollY > 4 || !e.cancelable) return;
      e.preventDefault();
      start(journal);
    }
    if (desk.classList.contains('plain') || !desk.open) return;
    e.preventDefault();
    if (drag) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? size.h : 1;
    let pixels = e.deltaY * unit;
    if (target === 1 && (progress === 1 || session.direct || reduced.matches)) {
      // Accumulate small trackpad deltas only at rest. A direct exit has no
      // animation to interrupt, so require a more deliberate upward stroke.
      const now = performance.now();
      if (pixels > 0 || now > session.strokeUntil) session.stroke = 0;
      if (pixels > 0) return;
      session.strokeUntil = now + 180;
      session.stroke += pixels;
      if (-session.stroke <= (session.direct || reduced.matches ? 90 : 35)) return;
      pixels = session.stroke;
      session.stroke = 0;
    }
    move(pixels / 1000);
  }, { passive: false });

  desk.addEventListener('pointerdown', e => {
    if (!session || session.direct || reduced.matches || !e.isPrimary || e.button ||
        e.target.closest('a,button,.desk-ink')) return;
    // Only a normal release below the drag threshold can resume a trip.
    const resume = automatic && progress !== target ? target : null;
    pause();
    drag = { id: e.pointerId, y: e.clientY, moved: false, resume };
    desk.setPointerCapture(e.pointerId);
  });
  desk.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    const dy = drag.y - e.clientY;
    if (!dy || (!drag.moved && Math.abs(dy) < 4)) return;
    drag.y = e.clientY;
    drag.moved = true;
    move(dy / Math.max(220, .63 * size.h));
  });
  desk.addEventListener('pointerup', e => {
    if (e.pointerId !== drag?.id) return;
    const { moved, resume } = drag;
    release();
    if (moved) {
      // The last move may have arrived in the same frame as pointerup.
      if (progress !== target) {
        progress = target;
        if (session.ready) render();
      }
      if (!progress) return finish();
      settleEdge();
    } else if (resume !== null) play(resume);
    else settleEdge();
  });

  function pause() {
    clearTimeout(settle);
    cancelAnimationFrame(frame);
    frame = previous = session.stroke = 0;
    automatic = false;
    target = progress;
    desk.style.setProperty('--target', target);
    // A press may land before the first decode. Keep loading layers hidden.
    if (session.ready) render();
  }

  function interrupt() {
    if (!session || session.direct || reduced.matches) return;
    if (!session.ready || (!drag && automatic && target === 0)) return finish();
    release();
    pause();
    if (!progress) finish();
    else if (session.distance) remember();
  }
  for (const event of ['pointercancel', 'lostpointercapture']) {
    desk.addEventListener(event, e => { if (e.pointerId === drag?.id) interrupt(); });
  }
  window.addEventListener('blur', interrupt);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) interrupt();
    else if (progress !== target) schedule();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) finishFold?.();
    if (session && reduced.matches) play(target ? 1 : 0);
  });
  stage.addEventListener('studyfit', () => {
    measure();
    if (session?.ready) render();
  });

  const gallery = byId('studyPlates');
  const plates = [null, ...gallery.querySelectorAll('[data-plate]')];
  // The camera, page animation and illustration switch use the same boundary.
  const spread = matchMedia('(min-aspect-ratio: 106/100)');
  const switches = ink.querySelectorAll('.plate-switch');

  function revealPlate(show) {
    ink.classList.toggle('viewing-plate', show);
    for (const button of switches) {
      button.firstElementChild.hidden = show;
      button.lastElementChild.hidden = !show;
    }
  }

  function syncSnapshot() {
    const showSpread = leaf === 0 && spread.matches && !desk.classList.contains('plain');
    if (snapPhoto) snapPhoto.hidden = snapPhoto.inert = !showSpread;
    if (snapNarrow) snapNarrow.hidden = snapNarrow.inert = leaf !== 0 || showSpread;
  }

  function fitPlates() {
    const returnFocus = document.activeElement?.matches('.plate-switch');
    const snapFocused = document.activeElement === snapPhoto || document.activeElement === snapNarrow;
    finishFold?.();
    revealPlate(false);
    desk.classList.toggle('single-page', !spread.matches);
    (spread.matches ? byId('turn') : ink).append(gallery);
    syncSnapshot();
    if (returnFocus && session) focusPage();
    else if (snapFocused && session) {
      const nextSnap = snapPhoto && !snapPhoto.hidden ? snapPhoto : snapNarrow;
      if (nextSnap && !nextSnap.hidden) nextSnap.focus({ preventScroll: true });
    }
  }

  function legend(index, active) {
    for (const line of plates[index].querySelectorAll('[data-legend]')) {
      line.hidden = line.dataset.legend !== active;
    }
  }

  function drawMemory(revised) {
    plates[1].classList.toggle('checked', revised);
    legend(1, revised ? 'checked' : 'origin');
  }

  // Map the same two digests as the right-hand grid, MSB first. Read the
  // instrument clockwise from twelve, completing the outermost track first.
  function engraveDigest() {
    const grid = ink.querySelector('.bit-grid');
    const { before, after } = grid.dataset;
    const tracks = byId('sm3Tracks');
    const point = (radius, index) => {
      const theta = index * Math.PI / 32;
      return [radius * Math.sin(theta), -radius * Math.cos(theta)].map(n => n.toFixed(2)).join(' ');
    };
    const bits = hex => Array.from(hex, digit => parseInt(digit, 16).toString(2).padStart(4, '0')).join('');
    const a = bits(before), b = bits(after);
    for (let i = 0; i < a.length; i++) {
      const outer = 208 - 29 * Math.floor(i / 64);
      const start = i + .065, end = i + .935;
      const cell = document.createElementNS(tracks.namespaceURI, 'path');
      cell.setAttribute('d', 'M' + [point(outer, start), point(outer, end),
        point(outer - 23, end), point(outer - 23, start)].join('L') + 'Z');
      cell.classList.toggle('one', a[i] === '1');
      cell.classList.toggle('diff', a[i] !== b[i]);
      tracks.append(cell);
      const square = grid.appendChild(document.createElement('i'));
      if (a[i] !== b[i]) changed.push(square);
    }
  }

  function drawDigest(flipped) {
    plates[2].classList.toggle('flipped', flipped);
    const letter = flipped ? 'A' : 'a';
    plates[2].querySelector('.digest-word').textContent = letter;
    plates[2].querySelector('.digest-byte').textContent = letter.charCodeAt(0).toString(2).padStart(8, '0');
    legend(2, flipped ? 'flipped' : 'origin');
  }

  function drawEvidence(group, value) {
    if (group === 'case') {
      const part = {stopped: 'service', unreadable: 'config', busy: 'job'}[value];
      for (const piece of plates[3].querySelectorAll('[data-part]')) {
        piece.classList.toggle('selected', piece.dataset.part === part);
      }
      legend(3, value || 'origin');
    } else {
      for (const frame of plates[4].querySelectorAll('[data-frame]')) {
        frame.classList.toggle('in-range', Number(frame.dataset.frame) <= Number(value));
        frame.classList.toggle('at-end', frame.dataset.frame === value);
      }
      plates[4].dataset.reel = value || '';
      legend(4, value ? 'line' + value : 'origin');
    }
  }

  // One history entry for the entire book. Keep the reader's work between leaves.
  const pages = Array.from(ink.querySelectorAll('[data-leaf]'));
  const tabs = ink.querySelectorAll('.folio-tabs button');
  const flip = byId('flipBit');
  const changed = [];
  const answers = {};
  let leaf = 0, finishFold;
  fitPlates();
  spread.addEventListener('change', fitPlates);

  function showBit(flipped) {
    // A reload can restore a previous flip while another page is open.
    if (flipped && !changed.length) engraveDigest();
    drawDigest(flipped);
    answers.flipped = flipped;
    flip.textContent = flipped ? flip.dataset.undo : flip.dataset.flip;
    byId('bitOperator').textContent = flipped ? '→' : '=';
    byId('inputWord').textContent = flipped ? 'Abc' : 'abc';
    byId('deltaCount').textContent = flipped ? changed.length : '0';
    const result = byId('bitResult');
    result.textContent = flipped ? result.dataset.changed : result.dataset.idle;
    for (const square of changed) square.classList.toggle('marked', flipped);
  }

  function answer(group, value) {
    drawEvidence(group, value);
    answers[group] = value;
    const reply = byId(group === 'end' ? 'citeResult' : 'caseResult');
    let copy = reply.dataset.idle;
    for (const button of ink.querySelectorAll('[data-' + group + ']')) {
      const active = button.dataset[group] === value;
      button.setAttribute('aria-pressed', String(active));
      if (group === 'end') button.classList.toggle('in-range', Number(button.dataset.end) <= Number(value));
      if (active) copy = button.dataset.reply;
    }
    reply.textContent = copy;
  }

  function focusPage() {
    if (ink.classList.contains('viewing-plate')) {
      pages[leaf].querySelector('.plate-switch').focus({ preventScroll: true });
      return;
    }
    // The text fallback scrolls. Start it at the first control so the question
    // stays in view even when its answer buttons are below the fold.
    const plain = desk.classList.contains('plain');
    if (plain) desk.scrollTop = 0;
    const selector = plain ? 'button' : '.folio-row, #check, #flipBit, [data-case], [data-end]';
    pages[leaf].querySelector(selector).focus({ preventScroll: !plain });
  }

  function selectLeaf(next, animate) {
    if (finishFold) {
      finishFold();
      // Flush the removed animation classes before a reversal reuses either face.
      void desk.offsetWidth;
    }
    revealPlate(false);
    if (next === 2 && !changed.length) engraveDigest();
    const previous = leaf;
    leaf = next;
    pages.forEach((page, i) => {
      page.hidden = page.inert = i !== next;
      if (plates[i]) plates[i].hidden = plates[i].inert = i !== next;
    });
    syncSnapshot();
    tabs.forEach((tab, i) => {
      if (i + 1 === next) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
    if (!animate || previous === next || reduced.matches || desk.classList.contains('plain')) return;

    // The paper texture travels with its own ink, pivoting at the existing seam.
    const backwards = next < previous;
    const left = spread.matches ? plates[Math.max(previous, next)] : null;
    const over = pages[Math.min(previous, next)];
    const old = pages[previous];
    old.hidden = false;
    over.classList.add('lifting');
    over.classList.toggle('returning', backwards);
    if (left) {
      if (previous) plates[previous].hidden = false;
      left.classList.add('laying');
      left.classList.toggle('returning', backwards);
    }
    const last = backwards || !left ? over : left;
    finishFold = event => {
      // The right page becomes clickable as soon as its cover lifts away,
      // even while the illustration is still landing on the opposite page.
      if (event?.target === over && last !== over) {
        over.hidden = true;
        over.classList.remove('lifting');
        return;
      }
      if (event && event.target !== last) return;
      over.removeEventListener('animationend', finishFold);
      last.removeEventListener('animationend', finishFold);
      left?.classList.remove('laying', 'returning');
      if (previous) plates[previous].hidden = true;
      over.classList.remove('lifting', 'returning');
      old.hidden = true;
      finishFold = null;
    };
    if (last !== over) over.addEventListener('animationend', finishFold);
    last.addEventListener('animationend', finishFold);
  }

  function openBook(origin, restore) {
    // History entries from the original single-page notebook all mean RepoLens.
    const explicit = !restore && origin?.dataset?.openLeaf ? Number(origin.dataset.openLeaf) : null;
    const start = Number.isInteger(explicit) ? explicit : (!restore && (origin === journal || origin === phone) ? 0 : 1);
    const savedLeaf = restore?.leaf;
    selectLeaf(Number.isInteger(savedLeaf) && pages[savedLeaf] ? savedLeaf : start, false);
    const saved = restore?.answers || {};
    setRevised(!!restore?.revised);
    showBit(!!saved.flipped);
    answer('case', saved.case);
    answer('end', saved.end);
  }

  function turnTo(next) {
    if (!pages[next] || next === leaf) return;
    if (target < progress) pause();
    selectLeaf(next, true);
    focusPage();
    remember();
  }
  ink.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.hasAttribute('data-open-relay')) return;
    if (button.hasAttribute('data-go')) return turnTo(Number(button.dataset.go));
    if (target < progress) pause();
    if (button.classList.contains('plate-switch')) {
      finishFold?.();
      if (session.distance) remember();
      return revealPlate(!ink.classList.contains('viewing-plate'));
    }
    if (button === check) setRevised(byId('after').hidden);
    if (button === flip) showBit(!answers.flipped);
    if (button.dataset.case) answer('case', button.dataset.case);
    if (button.dataset.end) answer('end', button.dataset.end);
    remember();
  });

  function setRevised(revised) {
    drawMemory(revised);
    byId('after').hidden = byId('test').hidden = byId('experiment').hidden = !revised;
    ink.querySelector('ins').hidden = !revised;
    byId('before').hidden = revised;
    ink.querySelector('.desk-quote span').hidden = revised;
    ink.querySelector('.desk-quote del').hidden = !revised;
    check.textContent = revised ? check.dataset.original : check.dataset.check;
  }

  notes?.classList.add('has-notebook-summary');
  notes?.setAttribute('aria-haspopup', 'dialog');
  const cabinetNote = byId('fromCabinet');
  if (cabinetNote) cabinetNote.hidden = false;
  if (cabExplainer) cabExplainer.hidden = false;
  stage.classList.add('has-notebook');
  measure();
})();

/* Homepage specimen bench + desk cipher folio progressive enhancement.
   Hydrates 256-bit SM3 grids and wires the gm-crypto-rs desk inspection modal;
   all controls keep pure-CSS or direct-link fallbacks when JS is disabled. */
(() => {
  'use strict';
  const hydrateSm3 = (wrapId, mapId, radioName) => {
    const wrap = document.getElementById(wrapId);
    const map = document.getElementById(mapId);
    const radios = document.querySelectorAll('input[name="' + radioName + '"]');
    if (!wrap || !map || !radios.length || !map.dataset.base) return;
    const bits = hex => Array.from(hex, ch => parseInt(ch, 16).toString(2).padStart(4, '0')).join('');
    const base = bits(map.dataset.base);
    const cells = Array.from({ length: base.length }, () => map.appendChild(document.createElement('i')));
    const paint = digest => {
      const next = bits(digest || map.dataset.base);
      for (let i = 0; i < cells.length; i++) cells[i].classList.toggle('is-changed', base[i] !== next[i]);
    };
    for (const input of radios) {
      input.addEventListener('change', () => { if (input.checked) paint(input.dataset.digest); });
      if (input.checked) paint(input.dataset.digest);
    }
    wrap.hidden = false;
  };
  hydrateSm3('benchSm3Wrap', 'benchSm3Map', 'bench-sm3');
  hydrateSm3('folioSm3Wrap', 'folioSm3Map', 'folio-sm3');

  const folio = document.getElementById('cipherFolio');
  const stage = document.getElementById('studyStage');
  const world = document.getElementById('studyWorld');
  const slip = document.getElementById('cipherSlip');
  const lamp = document.getElementById('studyLamp');
  const phoneSlip = document.getElementById('fromPhoneCipher');
  const cabSlip = document.getElementById('fromCabinetCipher');
  const benchBtn = document.getElementById('fromBenchCipher');
  const closeBtn = document.getElementById('cipherClose');
  if (!folio?.showModal || !stage || !world || !slip || !phoneSlip || !closeBtn ||
      !document.body.classList.contains('has-study')) return;

  let opener = null;
  const measureCipher = () => {
    const x = parseFloat(world.style.left), y = parseFloat(world.style.top);
    const scale = parseFloat(world.style.width) / 1672;
    const left = x + 250 * scale;
    const top = y + 598 * scale;
    const cropped = left < Math.max(105, scale * 110) || top > innerHeight - 70;
    slip.hidden = cropped;
    phoneSlip.hidden = !cropped;
    if (lamp) {
      const lampLeft = x + 187 * scale;
      const lampTop = y + 478 * scale;
      lamp.hidden = lampLeft < 6 || lampTop < 56 || top > innerHeight - 70;
    }
  };
  const closeFolio = () => {
    if (folio.open) folio.close();
    folio.hidden = true;
    document.documentElement.classList.remove('at-cipher');
    let target = opener;
    opener = null;
    if (target && (target.hidden || target.closest('[inert]'))) target = phoneSlip.hidden ? slip : phoneSlip;
    target?.focus({ preventScroll: true });
  };
  const openFolio = (trigger) => {
    if (folio.open || document.getElementById('closeup')?.open || document.getElementById('agentRelayDialog')?.open) return;
    opener = trigger;
    folio.hidden = false;
    document.documentElement.classList.add('at-cipher');
    folio.showModal();
    const sheet = folio.querySelector('.cipher-sheet');
    if (sheet) sheet.scrollTop = 0;
    closeBtn.focus({ preventScroll: true });
  };

  if (cabSlip) cabSlip.hidden = false;
  for (const trigger of [slip, phoneSlip, cabSlip, benchBtn].filter(Boolean)) {
    trigger.addEventListener('click', () => openFolio(trigger));
  }
  if (benchBtn) {
    benchBtn.hidden = false;
    const fallback = document.querySelector('.workbench-sm3__fallback-cipher');
    if (fallback) fallback.hidden = true;
  }
  closeBtn.addEventListener('click', closeFolio);
  folio.addEventListener('click', e => { if (e.target === folio) closeFolio(); });
  folio.addEventListener('cancel', e => { e.preventDefault(); closeFolio(); });
  folio.addEventListener('close', () => { if (!folio.hidden) closeFolio(); });
  window.addEventListener('pageshow', () => { if (!folio.open && !folio.hidden) closeFolio(); });
  stage.addEventListener('studyfit', measureCipher);
  measureCipher();
})();
