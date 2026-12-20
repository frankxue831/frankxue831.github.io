(function () {
    'use strict';

    var root = document.querySelector('[data-replay-app]');
    var dataNode = document.getElementById('replayData');
    if (!root || !dataNode) return;

    var data;
    try {
        data = JSON.parse(dataNode.textContent);
    } catch (e) {
        return;
    }
    if (!data || !Array.isArray(data.sessions) || !data.sessions.length) return;

    var ui = data.ui || {};
    var sessionsById = {};
    data.sessions.forEach(function (s) { sessionsById[s.id] = s; });

    var frameImg = document.getElementById('replayFrame');
    var markEl = document.getElementById('replayMark');
    var captionBox = document.getElementById('replayCaptionBox');
    var captionTitle = document.getElementById('replayCaptionTitle');
    var coordsEl = document.getElementById('replayCoords');
    var stateEl = document.getElementById('replayState');
    var progressEl = document.getElementById('replayProgress');
    var indexEl = document.getElementById('replayIndex');
    var paceEl = document.getElementById('replayPace');
    var asideBadge = document.getElementById('replayAsideBadge');
    var asideStats = document.getElementById('replayAsideStats');
    var stepListEl = document.getElementById('replayStepList');
    var interviewListEl = document.getElementById('replayInterviewList');
    var panelSteps = document.getElementById('replayPanelSteps');
    var panelInterview = document.getElementById('replayPanelInterview');
    var zoomDialog = document.getElementById('replayZoom');
    var zoomTitle = document.getElementById('replayZoomTitle');
    var zoomImg = document.getElementById('replayZoomImg');
    var zoomMark = document.getElementById('replayZoomMark');

    var sessionTabs = Array.prototype.slice.call(root.querySelectorAll('[data-session]'));
    var phaseBtns = Array.prototype.slice.call(root.querySelectorAll('[data-phase]'));
    var panelTabs = Array.prototype.slice.call(root.querySelectorAll('[data-panel]'));
    var prevBtn = root.querySelector('[data-action="prev"]');
    var nextBtn = root.querySelector('[data-action="next"]');
    var playBtn = root.querySelector('[data-action="play"]');
    var markBtn = root.querySelector('[data-action="toggle-mark"]');

    var state = {
        sessionId: data.sessions[0].id,
        idx: 0,
        after: false,
        showMark: true,
        panel: 'steps',
        playing: false,
        timer: null
    };

    var preloaded = {};
    function preload(file) {
        if (!file || preloaded[file]) return;
        preloaded[file] = true;
        var img = new Image();
        img.src = data.imgBase + file;
    }

    function pad(n) {
        return n < 10 ? '0' + n : String(n);
    }

    function currentSession() {
        return sessionsById[state.sessionId] || data.sessions[0];
    }

    function sessionTitle(session) {
        return session.tag ? (session.id + ' · ' + session.tag) : session.id;
    }

    function opLabel(step) {
        if (step.op === 'click') return ui.op_click || 'Click';
        if (step.op === 'scroll') return ui.op_scroll || 'Scroll';
        return ui.op_stop || 'Stop';
    }

    function detailLabel(step) {
        if (step.op === 'click') return '(' + step.args[0] + ', ' + step.args[1] + ')';
        if (step.op === 'scroll') {
            var dir = step.args[0] >= 0 ? (ui.scroll_down || 'Down') : (ui.scroll_up || 'Up');
            return dir + ' ' + Math.abs(step.args[0]) + ' px';
        }
        return ui.no_new_frame || 'No new frame';
    }

    function endLabel(session) {
        return session.endType === 'stop' ? (ui.end_stop || 'Stop') : (ui.end_cap || 'Cap');
    }

    function stopPlayback() {
        if (state.timer) {
            window.clearTimeout(state.timer);
            state.timer = null;
        }
        state.playing = false;
    }

    function setPanel(name) {
        state.panel = name === 'interview' ? 'interview' : 'steps';
        panelTabs.forEach(function (btn) {
            btn.setAttribute('aria-selected', btn.getAttribute('data-panel') === state.panel ? 'true' : 'false');
        });
        panelSteps.hidden = state.panel !== 'steps';
        panelInterview.hidden = state.panel !== 'interview';
    }

    function renderSessionChrome() {
        var session = currentSession();
        sessionTabs.forEach(function (tab) {
            tab.setAttribute('aria-selected', tab.getAttribute('data-session') === session.id ? 'true' : 'false');
        });
        asideBadge.textContent = sessionTitle(session);
        asideStats.textContent = session.steps.length + (ui.steps_unit || '') + ' · ' + endLabel(session);

        stepListEl.textContent = '';
        session.steps.forEach(function (step, i) {
            var li = document.createElement('li');
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'replay-stepbtn';
            btn.setAttribute('data-step-idx', String(i));

            var num = document.createElement('span');
            num.className = 'replay-stepbtn__num';
            num.textContent = pad(i + 1);

            var body = document.createElement('span');
            body.className = 'replay-stepbtn__label';
            body.textContent = opLabel(step) + ' ' + detailLabel(step);

            btn.appendChild(num);
            btn.appendChild(body);
            btn.addEventListener('click', function () {
                stopPlayback();
                state.idx = i;
                state.after = false;
                paint();
            });
            li.appendChild(btn);
            stepListEl.appendChild(li);
        });

        interviewListEl.textContent = '';
        (data.questions || []).forEach(function (q, i) {
            var dt = document.createElement('dt');
            dt.textContent = (i + 1) + '. ' + q;
            var dd = document.createElement('dd');
            dd.textContent = (session.interview && session.interview[i]) ? session.interview[i] : '';
            interviewListEl.appendChild(dt);
            interviewListEl.appendChild(dd);
        });
    }

    function applyMark(el, step, visible) {
        if (!el) return;
        el.hidden = !visible;
        if (visible) {
            el.style.setProperty('--mark-x', (step.args[0] / (data.width / 100)).toFixed(3) + '%');
            el.style.setProperty('--mark-y', (step.args[1] / (data.height / 100)).toFixed(3) + '%');
        }
    }

    function paint() {
        var session = currentSession();
        var steps = session.steps;
        if (state.idx < 0) state.idx = 0;
        if (state.idx >= steps.length) state.idx = steps.length - 1;
        var step = steps[state.idx];
        var isStop = step.op === 'stop';
        var isLast = state.idx === steps.length - 1;
        var file = state.after ? step.j : step.i;
        var src = data.imgBase + file;
        var phaseWord = state.after ? (ui.after || 'After') : (ui.before || 'Before');
        var stepNum = pad(state.idx + 1);

        if (frameImg.getAttribute('src') !== src) {
            frameImg.setAttribute('src', src);
        }
        var altText = (ui.frame_alt_tpl || '{session} {step} ({phase})')
            .replace('{session}', session.id)
            .replace('{step}', stepNum)
            .replace('{phase}', phaseWord);
        frameImg.setAttribute('alt', altText);

        var hasHit = step.op === 'click' && !state.after;
        applyMark(markEl, step, state.showMark && hasHit);

        captionTitle.textContent = session.id + ' · ' + (ui.step_prefix || '') + stepNum + (ui.step_suffix || '') + ' · ' + opLabel(step);
        coordsEl.textContent = detailLabel(step);

        var statusText = ui.state_before || '';
        var archivedNotice = false;
        if (state.after) {
            if (isStop) {
                statusText = ui.state_after_stop || '';
            } else if (step.sent) {
                statusText = ui.state_after_sent || '';
            } else {
                statusText = ui.state_after_archived || '';
                archivedNotice = true;
            }
        }
        stateEl.textContent = statusText;
        captionBox.classList.toggle('is-notice', archivedNotice);

        var pct = ((state.idx + 1) / steps.length * 100).toFixed(2) + '%';
        progressEl.style.setProperty('--progress', pct);
        indexEl.textContent = stepNum + ' / ' + pad(steps.length);

        prevBtn.disabled = state.idx === 0 && !state.after;
        nextBtn.disabled = isLast && (state.after || isStop);

        phaseBtns.forEach(function (btn) {
            var isAfterBtn = btn.getAttribute('data-phase') === 'after';
            btn.setAttribute('aria-pressed', (isAfterBtn === state.after) ? 'true' : 'false');
        });

        markBtn.disabled = !hasHit;
        markBtn.setAttribute('aria-pressed', state.showMark ? 'true' : 'false');
        markBtn.textContent = state.showMark ? (ui.hide_mark || 'Hide target') : (ui.show_mark || 'Show target');

        if (state.playing) {
            playBtn.textContent = 'Ⅱ ' + (ui.pause || 'Pause');
        } else if (isLast && (state.after || isStop)) {
            playBtn.textContent = '↻ ' + (ui.replay || 'Replay');
        } else {
            playBtn.textContent = '▶ ' + (ui.play || 'Play');
        }

        var items = stepListEl.querySelectorAll('.replay-stepbtn');
        Array.prototype.forEach.call(items, function (btn, i) {
            if (i === state.idx) {
                btn.setAttribute('aria-current', 'step');
                if (state.panel === 'steps') {
                    var listRect = stepListEl.getBoundingClientRect();
                    var btnRect = btn.getBoundingClientRect();
                    if (btnRect.top < listRect.top) {
                        stepListEl.scrollTop -= (listRect.top - btnRect.top + 6);
                    } else if (btnRect.bottom > listRect.bottom) {
                        stepListEl.scrollTop += (btnRect.bottom - listRect.bottom + 6);
                    }
                }
            } else {
                btn.removeAttribute('aria-current');
            }
        });

        // Preload counterpart and next step frames for snappy stepping.
        preload(state.after ? step.i : step.j);
        if (steps[state.idx + 1]) {
            preload(steps[state.idx + 1].i);
            preload(steps[state.idx + 1].j);
        }

        if (zoomDialog && zoomDialog.open) {
            syncZoom();
        }
    }

    function syncZoom() {
        var session = currentSession();
        var step = session.steps[state.idx];
        var hasHit = step.op === 'click' && !state.after;
        zoomTitle.textContent = captionTitle.textContent + ' · ' + coordsEl.textContent;
        zoomImg.setAttribute('src', frameImg.getAttribute('src'));
        zoomImg.setAttribute('alt', frameImg.getAttribute('alt'));
        applyMark(zoomMark, step, state.showMark && hasHit);
    }

    function selectSession(id, stepIdx, after, panel) {
        if (!sessionsById[id]) return;
        stopPlayback();
        var changed = state.sessionId !== id;
        state.sessionId = id;
        state.idx = typeof stepIdx === 'number' ? stepIdx : 0;
        state.after = !!after;
        if (changed) renderSessionChrome();
        if (panel) setPanel(panel);
        paint();
    }

    function stepForward() {
        var session = currentSession();
        var step = session.steps[state.idx];
        var isLast = state.idx === session.steps.length - 1;
        if (!state.after && step.op !== 'stop') {
            state.after = true;
        } else if (!isLast) {
            state.idx += 1;
            state.after = false;
        } else {
            stopPlayback();
            return false;
        }
        return true;
    }

    function scheduleTick() {
        if (!state.playing) return;
        var base = Number(paceEl.value) || 2300;
        var delay = Math.round(base * (state.after ? 0.45 : 0.55));
        state.timer = window.setTimeout(function () {
            if (!stepForward()) {
                paint();
                return;
            }
            var session = currentSession();
            var step = session.steps[state.idx];
            if (state.idx === session.steps.length - 1 && (state.after || step.op === 'stop')) {
                stopPlayback();
            }
            paint();
            scheduleTick();
        }, delay);
    }

    function togglePlay() {
        if (state.playing) {
            stopPlayback();
            paint();
            return;
        }
        var session = currentSession();
        var step = session.steps[state.idx];
        if (state.idx === session.steps.length - 1 && (state.after || step.op === 'stop')) {
            state.idx = 0;
            state.after = false;
        }
        state.playing = true;
        paint();
        scheduleTick();
    }

    sessionTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            selectSession(tab.getAttribute('data-session'), 0, false);
        });
    });

    phaseBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            stopPlayback();
            state.after = btn.getAttribute('data-phase') === 'after';
            paint();
        });
    });

    panelTabs.forEach(function (btn) {
        btn.addEventListener('click', function () {
            setPanel(btn.getAttribute('data-panel'));
            paint();
        });
    });

    prevBtn.addEventListener('click', function () {
        stopPlayback();
        if (state.after) {
            state.after = false;
        } else if (state.idx > 0) {
            state.idx -= 1;
            state.after = false;
        }
        paint();
    });

    nextBtn.addEventListener('click', function () {
        stopPlayback();
        if (state.idx < currentSession().steps.length - 1) {
            state.idx += 1;
            state.after = false;
        } else if (!state.after && currentSession().steps[state.idx].op !== 'stop') {
            state.after = true;
        }
        paint();
    });

    playBtn.addEventListener('click', togglePlay);

    markBtn.addEventListener('click', function () {
        state.showMark = !state.showMark;
        paint();
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-action="enlarge"]'), function (btn) {
        btn.addEventListener('click', function () {
            if (!zoomDialog || typeof zoomDialog.showModal !== 'function') return;
            stopPlayback();
            paint();
            syncZoom();
            zoomDialog.showModal();
        });
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-action="close-zoom"]'), function (btn) {
        btn.addEventListener('click', function () {
            if (zoomDialog && zoomDialog.open) zoomDialog.close();
        });
    });

    // Curated moment chips & inline prose jump triggers.
    var jumpEls = document.querySelectorAll('[data-replay-jump]');
    Array.prototype.forEach.call(jumpEls, function (el) {
        el.addEventListener('click', function (ev) {
            var spec = (el.getAttribute('data-replay-jump') || '').split(':');
            if (!spec[0] || !sessionsById[spec[0]]) return;
            ev.preventDefault();
            var stepNum = parseInt(spec[1], 10);
            var idx = isNaN(stepNum) ? 0 : Math.max(0, stepNum - 1);
            var after = spec[2] === 'after';
            var panel = spec[3] || null;
            selectSession(spec[0], idx, after, panel);
            var anchor = document.getElementById('replayStageAnchor') || document.getElementById('replay-theater');
            if (anchor) {
                var rect = anchor.getBoundingClientRect();
                if (rect.top < 78 || rect.top > window.innerHeight * 0.45) {
                    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    anchor.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                }
            }
        });
    });

    root.addEventListener('keydown', function (ev) {
        if (zoomDialog && zoomDialog.open) return;
        if (ev.altKey || ev.metaKey || ev.ctrlKey) return;
        var tag = ev.target && ev.target.tagName;
        if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (ev.key === 'ArrowLeft') {
            ev.preventDefault();
            prevBtn.click();
        } else if (ev.key === 'ArrowRight') {
            ev.preventDefault();
            nextBtn.click();
        } else if (ev.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') {
            ev.preventDefault();
            togglePlay();
        }
    });

    // Initialize from URL hash like #P02-03 if present.
    var hash = (window.location.hash || '').slice(1).toUpperCase();
    var m = hash.match(/^(P0[1-6])(?:-(\d{1,2}))?$/);
    var fromHash = false;
    if (m && sessionsById[m[1]]) {
        state.sessionId = m[1];
        if (m[2]) state.idx = Math.max(0, parseInt(m[2], 10) - 1);
        fromHash = true;
    }

    renderSessionChrome();
    paint();

    // The static link targets the records section even when the player is hidden.
    var skip = document.querySelector('.grok-relay__skip');
    if (skip && root.id) skip.setAttribute('href', '#' + root.id);

    if (fromHash) {
        var anchor = document.getElementById('replayStageAnchor') || document.getElementById('replay-theater');
        if (anchor) {
            window.requestAnimationFrame(function () {
                var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                anchor.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
            });
        }
    }
})();
