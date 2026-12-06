/* Scroll-reveal: fades/rises .reveal elements as they enter the viewport.
   Active only when <html> has `motion` (set by the head gate). Fail-open. */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('motion')) return;        // gate disabled -> visible
  if (!('IntersectionObserver' in window)) {              // belt-and-suspenders
    root.classList.remove('motion');
    return;
  }

  const targets = Array.from(document.querySelectorAll('.reveal'));
  const reveal = (el) => el.classList.add('is-revealed');
  let io = null;
  const revealInstant = (el) => { el.classList.add('is-revealed', 'is-revealed-instant'); if (io) io.unobserve(el); };
  const revealForHash = (hash) => {
    if (!hash || hash.length < 2) return;
    let target = null;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (_) { return; }
    if (!target) return;
    const host = target.closest('.reveal');
    if (host) revealInstant(host);
    const limit = target.getBoundingClientRect().top + window.scrollY;
    targets.forEach((el) => {
      if (!el.classList.contains('is-revealed') && el.getBoundingClientRect().top + window.scrollY <= limit) revealInstant(el);
    });
  };
  const sweepVisible = () => {
    const vh = window.innerHeight || root.clientHeight;
    let pending = 0;
    targets.forEach((el) => {
      if (el.classList.contains('is-revealed')) return;
      if (el.getBoundingClientRect().top < vh * 0.98) { reveal(el); if (io) io.unobserve(el); }
      else pending++;
    });
    if (!pending) window.removeEventListener('scroll', sweepVisible);
  };

  const vh = window.innerHeight || root.clientHeight;
  targets.forEach((el) => { if (el.getBoundingClientRect().top < vh * 0.95) revealInstant(el); });
  revealForHash(location.hash);

  io = new IntersectionObserver((entries, obs) => {
    const viewH = window.innerHeight || root.clientHeight;
    entries.forEach((e) => {
      if (e.isIntersecting || e.boundingClientRect.top < viewH) { reveal(e.target); obs.unobserve(e.target); }
    });
  }, { threshold: 0, rootMargin: '0px 0px -2% 0px' });
  targets.forEach((el) => { if (!el.classList.contains('is-revealed')) io.observe(el); });

  document.addEventListener('click', (e) => { const a = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null; if (a) revealForHash(a.getAttribute('href')); });
  window.addEventListener('hashchange', () => revealForHash(location.hash));
  window.addEventListener('scroll', sweepVisible, { passive: true });
  window.addEventListener('pageshow', (e) => { if (e.persisted) { targets.forEach(revealInstant); window.removeEventListener('scroll', sweepVisible); } });
  root.setAttribute('data-reveal-ready', 'true');
})();
