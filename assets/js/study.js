/* Home page Mountain Study stage — progressive enhancement.
   Keeps the walnut cabinet coordinate-locked to the 1672x941 scene,
   wires cabinet open/close + keyboard/ARIA state, syncs day/night alt
   text with data-theme (owned by head.html + theme.js), and transitions
   the header overlay once the visitor scrolls into the Codex sections. */
(() => {
  'use strict';
  const stage = document.getElementById('studyStage');
  if (!stage) return;

  const world = document.getElementById('studyWorld');
  const cabinet = document.getElementById('studyCabinet');
  const archive = document.getElementById('studyArchive');
  const shutter = document.getElementById('studyShutter');
  const plaque = document.getElementById('studyPlaque');
  const plaqueText = document.getElementById('studyPlaqueText');
  const epigraph = document.getElementById('studyEpigraph');
  const entry = document.getElementById('studyEntry');
  const entryText = document.getElementById('studyEntryText');
  const statusEl = document.getElementById('studyStatus');
  const sceneImg = document.getElementById('studyImage');

  let isOpen = false;
  let discovered = false;

  const fitScene = () => {
    const width = stage.clientWidth || window.innerWidth;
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
  };

  const setOpen = (open, moveFocus, silent) => {
    isOpen = open;
    if (open) discovered = true;
    cabinet.classList.toggle('is-open', open);
    cabinet.classList.toggle('awaiting-discovery', !discovered && !open);
    cabinet.classList.remove('is-guided');
    stage.classList.toggle('is-cabinet-open', open);

    archive.inert = !open;
    shutter.inert = open;
    shutter.tabIndex = open ? -1 : 0;
    shutter.setAttribute('aria-expanded', String(open));
    plaque.setAttribute('aria-expanded', String(open));
    plaqueText.textContent = open ? plaque.dataset.closeLabel : plaque.dataset.openLabel;

    epigraph.textContent = open ? epigraph.dataset.openText : epigraph.dataset.closedText;
    entryText.textContent = open ? entry.dataset.openText : entry.dataset.closedText;
    if (open) entry.removeAttribute('aria-expanded');
    else entry.setAttribute('aria-expanded', 'false');

    if (!silent && statusEl) {
      statusEl.textContent = open ? statusEl.dataset.opened : statusEl.dataset.closed;
    }
    if (moveFocus) {
      const target = open ? archive.querySelector('a') : shutter;
      if (target) target.focus({ preventScroll: true });
    }
  };

  const syncAlt = () => {
    if (!sceneImg) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    sceneImg.alt = isDark ? sceneImg.dataset.altNight : sceneImg.dataset.altDay;
  };

  shutter.addEventListener('click', () => setOpen(true, true, false));
  plaque.addEventListener('click', () => setOpen(!isOpen, true, false));
  entry.addEventListener('click', (event) => {
    if (!isOpen) {
      event.preventDefault();
      setOpen(true, true, false);
    }
  });

  ['pointerenter', 'focus'].forEach((type) => {
    entry.addEventListener(type, () => { if (!isOpen) cabinet.classList.add('is-guided'); });
  });
  ['pointerleave', 'blur'].forEach((type) => {
    entry.addEventListener(type, () => cabinet.classList.remove('is-guided'));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen && archive.contains(document.activeElement)) {
      event.preventDefault();
      setOpen(false, true, false);
    }
  });

  if ('MutationObserver' in window) {
    new MutationObserver(syncAlt).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      document.body.classList.toggle('study-scrolled', !entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(stage);
  } else {
    const onScroll = () => {
      document.body.classList.toggle('study-scrolled', stage.getBoundingClientRect().bottom < 80);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  window.addEventListener('resize', fitScene);
  fitScene();
  syncAlt();
  setOpen(false, false, true);
})();
