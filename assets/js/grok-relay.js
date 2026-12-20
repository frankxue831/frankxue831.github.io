/* Interactive two-click Grok relay walkthrough (homepage dialog + note inline).
   Replays three real historical 960x640 frames (00 -> 01 -> 02) from session P02
   so a visitor acts as Codex's relay program for two clicks, then watches those
   two steps turn immediately into a playable filmstrip. No live agent calls. */
(function () {
    'use strict';

    var reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function isReduced() {
        return !!(reducedQuery && reducedQuery.matches);
    }

    function initRelay(root) {
        var img = root.querySelector('.grok-relay__img');
        var framePill = root.querySelector('[data-relay-frame-pill]');
        var ghost = root.querySelector('[data-relay-ghost]');
        var trail = root.querySelector('[data-relay-trail]');
        var ripple = root.querySelector('[data-relay-ripple]');
        var hotspot1 = root.querySelector('.grok-relay__hotspot--s1');
        var hotspot2 = root.querySelector('.grok-relay__hotspot--s2');
        var secondHint = root.querySelector('[data-return-to-1]');
        var ringHint = secondHint && secondHint.textContent;
        var playmark1 = root.querySelector('[data-relay-playmark="1"]');
        var playmark2 = root.querySelector('[data-relay-playmark="2"]');
        var panels = Array.prototype.slice.call(root.querySelectorAll('[data-relay-panel]'));
        var slots = Array.prototype.slice.call(root.querySelectorAll('[data-relay-slot]'));
        var hit1Btns = Array.prototype.slice.call(root.querySelectorAll('[data-relay-hit="1"]'));
        var hit2Btns = Array.prototype.slice.call(root.querySelectorAll('[data-relay-hit="2"]'));
        var replayBtn = root.querySelector('[data-relay-replay]');
        var resetBtn = root.querySelector('[data-relay-reset]');
        var liveEl = root.querySelector('[data-relay-live]');
        if (!img || !framePill || panels.length < 3 || slots.length < 3) return null;

        var urls = [root.getAttribute('data-f0'), root.getAttribute('data-f1'), root.getAttribute('data-f2')];
        var labels = [root.getAttribute('data-label-0'), root.getAttribute('data-label-1'), root.getAttribute('data-label-2')];
        var alts = [root.getAttribute('data-alt-0'), root.getAttribute('data-alt-1'), root.getAttribute('data-alt-2')];
        var announces = {
            s1: root.getAttribute('data-announce-1'),
            s2: root.getAttribute('data-announce-2'),
            reset: root.getAttribute('data-announce-reset')
        };
        var unlocked = 0;      // 0: initial, 1: after click 1, 2: after click 2 (done)
        var viewing = 0;       // which frame 0/1/2 is currently shown on screen
        var timers = [];
        var replaying = false;
        var preloaded = false;

        function preloadFrames() {
            if (preloaded) return;
            preloaded = true;
            urls.forEach(function (u) {
                if (!u) return;
                var i = new Image();
                i.src = u;
            });
        }

        function hideRipple() {
            if (!ripple) return;
            ripple.classList.remove('is-firing');
            ripple.hidden = true;
        }

        function clearTimers() {
            timers.forEach(function (t) { window.clearTimeout(t); });
            timers = [];
            hideRipple();
            replaying = false;
            if (replayBtn) {
                replayBtn.textContent = root.dataset.replayLabel || 'Replay';
                replayBtn.disabled = false;
            }
        }

        function fireRipple(step) {
            if (!ripple || isReduced()) return;
            ripple.classList.remove('is-s1', 'is-s2', 'is-firing');
            ripple.hidden = false;
            void ripple.offsetWidth;
            ripple.classList.add(step === 1 ? 'is-s1' : 'is-s2', 'is-firing');
            timers.push(window.setTimeout(hideRipple, 520));
        }

        function paintFrame(idx, showPlayMark) {
            viewing = idx;
            if (urls[idx] && img.getAttribute('src') !== urls[idx]) {
                img.setAttribute('src', urls[idx]);
            }
            img.setAttribute('alt', alts[idx] || '');
            framePill.textContent = labels[idx] || '';

            slots.forEach(function (slot, i) {
                var isUnlocked = i <= unlocked;
                slot.disabled = !isUnlocked;
                slot.classList.toggle('is-unlocked', isUnlocked);
                slot.classList.toggle('is-active', i === idx);
                slot.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
                var sub = slot.querySelector('[data-slot-sub]');
                if (sub) {
                    if (i === 1) sub.textContent = unlocked >= 1 ? root.dataset.slot1Done : root.dataset.slot1Wait;
                    if (i === 2) sub.textContent = unlocked >= 2 ? root.dataset.slot2Done : root.dataset.slot2Wait;
                }
            });

            if (playmark1) playmark1.hidden = !(showPlayMark && idx === 0);
            if (playmark2) playmark2.hidden = !(showPlayMark && idx === 1);
            if (ghost) ghost.hidden = !((unlocked === 1 && idx === 1) || (showPlayMark && idx === 1));
            if (trail) trail.hidden = !((unlocked === 1 && idx === 1) || (showPlayMark && idx === 1));
            if (hotspot1) hotspot1.hidden = !(unlocked === 0 && idx === 0 && !replaying);
            if (hotspot2) hotspot2.hidden = !(unlocked === 1 && idx === 1 && !replaying);
            if (secondHint && unlocked === 1) {
                secondHint.textContent = idx === 0 ? secondHint.getAttribute('data-return-to-1') : ringHint;
            }
        }

        function renderState() {
            root.setAttribute('data-state', String(unlocked));
            panels.forEach(function (p) {
                p.hidden = p.getAttribute('data-relay-panel') !== String(unlocked);
            });
            paintFrame(unlocked, false);
        }

        function announce(text) {
            if (liveEl && text) liveEl.textContent = text;
        }

        function doClick1() {
            if (unlocked !== 0) return;
            preloadFrames();
            clearTimers();
            fireRipple(1);
            unlocked = 1;
            renderState();
            announce(announces.s1);
        }

        function doClick2() {
            if (unlocked !== 1) return;
            preloadFrames();
            clearTimers();
            fireRipple(2);
            unlocked = 2;
            renderState();
            announce(announces.s2);
        }

        function reset() {
            clearTimers();
            unlocked = 0;
            renderState();
            announce(announces.reset);
        }

        function runMiniReplay() {
            if (unlocked < 2) return;
            clearTimers();
            replaying = true;
            if (replayBtn) {
                replayBtn.textContent = root.dataset.replayingLabel || 'Replaying…';
                replayBtn.disabled = true;
            }
            var stepMs = isReduced() ? 900 : 1250;
            paintFrame(0, true);
            timers.push(window.setTimeout(function () {
                fireRipple(1);
                paintFrame(1, true);
            }, stepMs));
            timers.push(window.setTimeout(function () {
                fireRipple(2);
                paintFrame(2, false);
                replaying = false;
                if (replayBtn) {
                    replayBtn.textContent = root.dataset.replayLabel || 'Replay';
                    replayBtn.disabled = false;
                }
            }, stepMs * 2));
        }

        hit1Btns.forEach(function (btn) {
            btn.addEventListener('click', doClick1);
        });
        hit2Btns.forEach(function (btn) {
            btn.addEventListener('click', doClick2);
        });
        slots.forEach(function (slot, i) {
            slot.addEventListener('click', function () {
                if (i > unlocked) return;
                clearTimers();
                var showMark = (unlocked === 2 && i < 2) || (unlocked === 1 && i === 0);
                paintFrame(i, showMark);
            });
        });
        if (replayBtn) replayBtn.addEventListener('click', runMiniReplay);
        if (resetBtn) resetBtn.addEventListener('click', reset);

        function stop() {
            var interrupted = replaying;
            clearTimers();
            if (interrupted) renderState();
        }

        renderState();
        return { preload: preloadFrames, stop: stop };
    }

    var instances = [];
    Array.prototype.forEach.call(document.querySelectorAll('[data-grok-relay]'), function (el) {
        var inst = initRelay(el);
        if (inst) instances.push({ el: el, api: inst });
    });

    // Study triggers (open cabinet marginalia + notebook tucked-in photo) -> in-study dialog.
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-open-relay]'));
    var dialog = document.getElementById('agentRelayDialog');
    var closeBtn = document.getElementById('agentRelayClose');
    if (triggers.length && dialog && typeof dialog.showModal === 'function' && closeBtn) {
        var dialogRelay = instances.find(function (item) { return dialog.contains(item.el); });
        var activeOpener = null;

        var isUsable = function (el) {
            return !!(el && !el.hidden && !el.closest('[hidden], [inert], dialog:not([open])'));
        };

        var closeDialog = function (options) {
            var target = activeOpener;
            activeOpener = null;
            if (dialogRelay) dialogRelay.api.stop();
            if (dialog.open) dialog.close();
            dialog.hidden = true;
            document.documentElement.classList.remove('at-relay');
            if (options && options.silentFocus) return;
            if (target && !isUsable(target)) {
                if (target.id === 'notebookSnapshot') target = document.getElementById('notebookSnapshotNarrow');
                else if (target.id === 'notebookSnapshotNarrow') target = document.getElementById('notebookSnapshot');
            }
            if (!isUsable(target)) {
                var fallbacks = [
                    document.getElementById('fromPhone'),
                    document.getElementById('journal'),
                    document.getElementById('studyShutter'),
                    document.getElementById('studyPlaque')
                ];
                target = fallbacks.find(isUsable) || null;
            }
            if (target && typeof target.focus === 'function') {
                target.focus({ preventScroll: true });
            }
        };

        var openDialog = function (opener) {
            if (dialog.open) return;
            var cipher = document.getElementById('cipherFolio');
            if (cipher && cipher.open) return;
            activeOpener = opener || null;
            var mode = opener && opener.getAttribute('data-open-relay');
            var label = mode === 'notebook'
                ? closeBtn.getAttribute('data-close-notebook')
                : closeBtn.getAttribute('data-close-study');
            if (label) closeBtn.textContent = label;
            if (dialogRelay) dialogRelay.api.preload();
            dialog.hidden = false;
            document.documentElement.classList.add('at-relay');
            dialog.showModal();
            var sheet = dialog.querySelector('.relay-sheet');
            if (sheet) sheet.scrollTop = 0;
            var firstAction = dialog.querySelector('[data-relay-panel]:not([hidden]) .grok-relay__act') || closeBtn;
            firstAction.focus({ preventScroll: true });
        };

        triggers.forEach(function (trigger) {
            trigger.setAttribute('aria-haspopup', 'dialog');
            trigger.addEventListener('click', function (ev) {
                if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
                ev.preventDefault();
                ev.stopPropagation();
                openDialog(trigger);
            });
        });

        closeBtn.addEventListener('click', function () { closeDialog(); });
        dialog.addEventListener('click', function (ev) {
            if (ev.target === dialog) closeDialog();
        });
        dialog.addEventListener('cancel', function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            closeDialog();
        });
        dialog.addEventListener('close', function () {
            // Ignore a queued close from a previous opening or one already handled above.
            if (!dialog.open && activeOpener) closeDialog();
        });
        window.addEventListener('frankxue:close-relay', function (ev) {
            if (dialog.open || !dialog.hidden) closeDialog(ev.detail);
        });
        window.addEventListener('popstate', function () {
            if (dialog.open || !dialog.hidden) closeDialog();
        });
        window.addEventListener('pageshow', function () {
            if (!dialog.open && !dialog.hidden) closeDialog();
        });
    } else if (instances.length) {
        // Inline note page: preload the 3 tiny opening frames quietly.
        instances.forEach(function (item) { item.api.preload(); });
    }
})();
