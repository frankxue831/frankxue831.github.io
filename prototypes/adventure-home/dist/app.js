(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const state = { lang: 'zh', cabinetOpen: false, cabinetDiscovered: false, page: null, motionOff: false, returnFocus: null };
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const colorPreference = matchMedia('(prefers-color-scheme: dark)');
  const themeStorageKey = 'frankxue-theme-preference';
  let themePreference = ['auto', 'day', 'night'].includes(document.documentElement.dataset.themePreference)
    ? document.documentElement.dataset.themePreference : 'auto';
  const themeIcons = {
    day: 'M10 1v2m0 14v2M1 10h2m14 0h2M3.6 3.6 5 5m10 10 1.4 1.4M3.6 16.4 5 15M15 5l1.4-1.4M13.5 10a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
    night: 'M16.9 12.3A7.2 7.2 0 0 1 7.7 3.1a7.2 7.2 0 1 0 9.2 9.2Z'
  };
  const copy = {
    zh: {
      role: '软件工程师', work: '作品', about: '关于', contact: '联系', selectedWork: '选一些作品', archiveFoot: '做过的东西，留在这里。',
      openInvitation: '点击开启', cabinetPreview: '03 · 工具与实验', openCabinet: '开启作品柜', closeCabinet: '合上柜门',
      openCabinetAction: '打开右侧作品柜',
      welcomeTitle: '一间山间书房，收着几件工具与实验。',
      welcomeText: '打开右侧作品柜，挑一个工具或实验。',
      welcomeOpenTitle: '柜已开，任选一件细看。',
      welcomeOpenText: '点柜里的项目，看看它怎样工作。',
      browseAll: '查看全部作品', browseWork: '直接浏览作品', footerPlace: '一间工作室，一些正在做的事。',
      preview: '设计预览', returnToRoom: '返回场景', backToWork: '全部作品', motionOn: '动效开启', motionOff: '动效关闭', motionSystem: '系统已减少动效',
      themeLabel: '场景光线', themeAuto: '跟随系统', themeAutoNote: '自动', themeDay: '日间', themeNight: '夜间', themeManual: '手动选择',
      worksEyebrow: 'FRANK XUE / 作品', worksTitle: '做过的一些东西。', worksIntro: '从密码学工具，到给编码 Agent 用的上下文，再到技术讲解实验。选一件看看。',
      aboutEyebrow: 'ABOUT / 关于', aboutTitle: '你好，我是 Frank。',
      aboutP1: '我是一名软件工程师，有数学与计算机科学背景。我喜欢把遇到的问题写下来，再试着做成自己能用的软件。',
      aboutP2: '这里放着我用 AI 参与开发的工具，也记录一些尝试、取舍和还没做完的事情。有人试用、提问，或者来一起改进，都是继续做下去的理由。',
      notes: '读一些记录', github: '在 GitHub 找我', contactEyebrow: 'CONTACT / 联系', contactTitle: '聊聊，或者一起做点什么。',
      contactP1: '欢迎试用，也欢迎指出不顺手的地方。项目问题和想法，可以直接在对应仓库的 Issues 或 Discussions 里留下。',
      contactP2: '如果只是想认识一下，也可以通过 LinkedIn 联系我。', githubRepos: '查看我的仓库', source: '查看源码', readCase: '阅读案例',
      prevProject: '上一件', nextProject: '下一件', projectPagerLabel: '切换其他作品',
      opened: '作品柜已打开，可以查看三个作品。', closed: '作品柜已合上。', room: '已返回工作室，作品柜保持原来的状态。',
      sceneAltDay: '石拱窗外是日光里的山峦，窗边放着书桌，右侧墙上嵌着一只作品柜。',
      sceneAltNight: '夜色中的山间工作室，石拱窗外是暗蓝色的山峦，室内灯光照着书桌与右侧的作品柜。',
      mainNav: '主要导航', roomName: '山间工作室', readerName: '内容阅读区'
    },
    en: {
      role: 'Software engineer', work: 'Work', about: 'About', contact: 'Contact', selectedWork: 'Selected work', archiveFoot: 'A few things I have made.',
      openInvitation: 'Click to open', cabinetPreview: '03 · TOOLS & EXPERIMENTS', openCabinet: 'Open cabinet', closeCabinet: 'Close cabinet',
      openCabinetAction: 'Open the cabinet',
      welcomeTitle: 'A mountain study, and a few things I’ve made.',
      welcomeText: 'Open the cabinet on the right and pick a tool or experiment.',
      welcomeOpenTitle: 'The cabinet is open — pick something to read.',
      welcomeOpenText: 'Choose a project in the cabinet to see how it works.',
      browseAll: 'Browse all work', browseWork: 'Browse the work', footerPlace: 'A quiet room. A few things in progress.',
      preview: 'Design preview', returnToRoom: 'Back to the room', backToWork: 'All work', motionOn: 'Motion on', motionOff: 'Motion off', motionSystem: 'Reduced by system',
      themeLabel: 'Scene lighting', themeAuto: 'Follow system', themeAutoNote: 'Auto', themeDay: 'Day', themeNight: 'Night', themeManual: 'Manual selection',
      worksEyebrow: 'FRANK XUE / WORK', worksTitle: 'A few things I have made.', worksIntro: 'Cryptographic tools, context for coding agents, and experiments in explaining technical ideas. Pick something to explore.',
      aboutEyebrow: 'ABOUT', aboutTitle: 'Hello, I’m Frank.',
      aboutP1: 'I’m a software engineer with a background in mathematics and computer science. I like starting with a problem I have encountered and turning it into something I can use.',
      aboutP2: 'This is where I share the tools I build with AI, along with the attempts, decisions and unfinished ideas along the way. People trying a project, asking questions or helping improve it give me a reason to keep going.',
      notes: 'Read some notes', github: 'Find me on GitHub', contactEyebrow: 'CONTACT', contactTitle: 'Say hello. Or make something together.',
      contactP1: 'Try something, and tell me what could work better. Project questions and ideas are welcome in the repository’s Issues or Discussions.',
      contactP2: 'For other conversations, you can also find me on LinkedIn.', githubRepos: 'Browse my repositories', source: 'View source', readCase: 'Read the case study',
      prevProject: 'Previous', nextProject: 'Next', projectPagerLabel: 'Switch between projects',
      opened: 'The cabinet is open. Three projects are available.', closed: 'The cabinet is closed.', room: 'Back in the room. The cabinet keeps its previous state.',
      sceneAltDay: 'A mountain study in daylight, with a desk beside an arched stone window and an archive cabinet set into the right wall.',
      sceneAltNight: 'A mountain study at night, with dark blue mountains outside the arched stone window and warm indoor light on the desk and archive cabinet.',
      mainNav: 'Main navigation', roomName: 'Mountain study', readerName: 'Reading area'
    }
  };
  const projects = {
    crypto: {
      name: 'gm-crypto-rs', kind: 'RUST / CRYPTOGRAPHY', source: 'https://github.com/frankxue831/gm-crypto-rs', case: 'https://www.frankxue.dev/projects/gm-crypto-rs/',
      motif: '<span>SM2</span><i></i><span>SM3</span><i></i><span>SM4</span>',
      zh: { short: 'SM2、SM3、SM4 的 Rust 实现', intro: '用 Rust 实现 SM2、SM3 和 SM4，面向需要这些密码算法的应用。', detail: '配套的浏览器工具可以直接输入内容，查看算法的实际输入与输出。源码、文档和使用说明也都可以公开查阅。', status: '已发布 · 源码公开', note: '项目尚未经过独立安全审计。', cta: '打开浏览器工具', demo: 'https://www.frankxue.dev/gm-crypto-web/?lang=zh' },
      en: { short: 'SM2, SM3 and SM4 in Rust', intro: 'A Rust implementation of SM2, SM3 and SM4 for applications that need these cryptographic algorithms.', detail: 'The companion browser tool lets you explore actual inputs and outputs. Source code, documentation and usage instructions are publicly available.', status: 'Released · Public source', note: 'The project has not been independently security-audited.', cta: 'Try the browser tool', demo: 'https://www.frankxue.dev/gm-crypto-web/?lang=en' }
    },
    repolens: {
      name: 'RepoLens', kind: 'RUST / AGENT TOOLS', source: 'https://github.com/frankxue831/repolens-kit',
      motif: '<span class="small">Code</span><i></i><span class="small">Context</span><i></i><span class="small">Agent</span>',
      zh: { short: '给编码 Agent 的代码库上下文', intro: '给 AI 编码 Agent 留下一份可以跨会话使用的代码库上下文。', detail: '扫描代码、保存决策和约定，再通过命令行或 MCP 取回这些信息。项目仍在早期开发，仓库里有快速开始说明。', status: '源码公开 · 早期开发', note: '当前以命令行和 MCP 为主要使用方式。', cta: '查看快速开始', demo: 'https://github.com/frankxue831/repolens-kit#readme' },
      en: { short: 'Repository context for coding agents', intro: 'Repository context that AI coding agents can carry between sessions.', detail: 'Scan code, keep decisions and conventions, and retrieve them through the CLI or MCP. The project is in early development, with getting-started instructions in the repository.', status: 'Public source · Pre-release', note: 'The current entry points are the CLI and MCP.', cta: 'Get started', demo: 'https://github.com/frankxue831/repolens-kit#readme' }
    },
    msr: {
      name: 'ManimSimpleRender', kind: 'PYTHON / VISUAL EXPLANATION', source: 'https://github.com/frankxue831/ManimSimpleRender', case: 'https://www.frankxue.dev/projects/explainer-engine/',
      motif: '<span class="small">Idea</span><i></i><span class="small">Scene</span><i></i><span class="small">Explain</span>',
      zh: { short: '技术动画与讲解实验', intro: '用动画探索怎样把代码关系和技术概念讲清楚。', detail: '现有工具支持批量渲染 Manim 场景。仓库中的 Explainer Engine 能把带源码引用的分镜生成配音讲解视频，案例页展示了实际制作的内容。', status: '源码公开 · 实验中', note: '这里展示的是现有视频讲解工具；新的互动演示方向仍在探索。', cta: '观看讲解案例', demo: 'https://www.frankxue.dev/projects/explainer-engine/' },
      en: { short: 'Experiments in visual explanation', intro: 'Experiments in making code relationships and technical concepts easier to see.', detail: 'The tools batch-render Manim scenes. Explainer Engine, in the same repository, turns source-citing storyboards into narrated videos. The case study includes examples made with the tools.', status: 'Public source · Experimental', note: 'These are the existing video tools. A new interactive demonstration direction is still being explored.', cta: 'Watch the examples', demo: 'https://www.frankxue.dev/projects/explainer-engine/' }
    }
  };
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const t = key => copy[state.lang][key];
  const link = (url, text, primary = false) => '<a class="action-link' + (primary ? ' primary' : '') + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(text) + '</a>';

  function fitScene() {
    const width = innerWidth, height = innerHeight;
    // Preserve the painted cabinet opening even at tablet/portrait aspect ratios.
    // Include the painted outer frame as well as the HTML opening in style.css.
    const scale = Math.min(Math.max(width / 1672, height / 941), (width - 48) / (1672 * .208));
    const worldWidth = 1672 * scale, worldHeight = 941 * scale;
    const desiredLeft = width < 701 ? width / 2 - worldWidth * .822 : (width - worldWidth) / 2;
    const left = Math.min(Math.max(desiredLeft, 24 - worldWidth * .719), width - 24 - worldWidth * .927);
    Object.assign($('world').style, { width: worldWidth + 'px', height: worldHeight + 'px', left: left + 'px', top: (height - worldHeight) / 2 + 'px' });
  }
  function announce(text) { $('status').textContent = text; }
  function renderEntry() {
    const open = state.cabinetOpen;
    document.body.classList.toggle('cabinet-open', open);
    $('cabinet').classList.toggle('awaiting-discovery', !state.cabinetDiscovered && !open);
    $('welcomeTitle').textContent = t(open ? 'welcomeOpenTitle' : 'welcomeTitle');
    $('welcomeText').textContent = t(open ? 'welcomeOpenText' : 'welcomeText');
    $('welcomeWorkText').textContent = t(open ? 'browseAll' : 'openCabinetAction');
    $('welcomeWork').setAttribute('aria-controls', open ? 'reader' : 'archive');
    if (open) $('welcomeWork').removeAttribute('aria-expanded');
    else $('welcomeWork').setAttribute('aria-expanded', 'false');
  }
  function setCabinet(open, focus = false) {
    state.cabinetOpen = open;
    if (open) state.cabinetDiscovered = true;
    $('cabinet').classList.toggle('open', open);
    $('cabinet').classList.remove('is-guided');
    $('archive').inert = !open;
    $('shutter').inert = open;
    $('shutter').tabIndex = open ? -1 : 0;
    $('shutter').setAttribute('aria-expanded', String(open));
    $('cabinetCaption').setAttribute('aria-expanded', String(open));
    $('cabinetCaptionText').textContent = t(open ? 'closeCabinet' : 'openCabinet');
    renderEntry();
    announce(t(open ? 'opened' : 'closed'));
    if (focus) (open ? $('archiveProjects').querySelector('button') : $('shutter')).focus({ preventScroll: true });
  }
  function projectRows(className) {
    return Object.entries(projects).map(([key, project], index) => {
      const num = String(index + 1).padStart(2, '0');
      return '<button class="' + className + '" data-project="' + key + '">' +
        '<span class="item-head"><span class="item-index" aria-hidden="true">' + num + '</span>' +
        '<strong>' + esc(project.name) + '</strong>' +
        '<span class="item-arrow" aria-hidden="true">→</span></span>' +
        '<span class="item-short">' + esc(project[state.lang].short) + '</span></button>';
    }).join('');
  }
  function projectPager(page) {
    const keys = Object.keys(projects);
    const idx = keys.indexOf(page);
    if (idx === -1) return '';
    const prevKey = idx > 0 ? keys[idx - 1] : null;
    const nextKey = idx < keys.length - 1 ? keys[idx + 1] : null;
    const prevBtn = prevKey
      ? '<button class="pager-button pager-prev" data-project="' + prevKey + '">' +
        '<span class="pager-meta"><span aria-hidden="true">←</span> ' + esc(t('prevProject')) + ' · ' + String(idx).padStart(2, '0') + '</span>' +
        '<strong>' + esc(projects[prevKey].name) + '</strong></button>'
      : '<span class="pager-spacer" aria-hidden="true"></span>';
    const nextBtn = nextKey
      ? '<button class="pager-button pager-next" data-project="' + nextKey + '">' +
        '<span class="pager-meta">' + String(idx + 2).padStart(2, '0') + ' · ' + esc(t('nextProject')) + ' <span aria-hidden="true">→</span></span>' +
        '<strong>' + esc(projects[nextKey].name) + '</strong></button>'
      : '<span class="pager-spacer" aria-hidden="true"></span>';
    return '<nav class="reader-pager" aria-label="' + esc(t('projectPagerLabel')) + '">' + prevBtn + nextBtn + '</nav>';
  }
  function renderReader() {
    const page = state.page;
    $('readerBack').hidden = !projects[page];
    let html = '';
    if (page === 'works') {
      html = '<p class="eyebrow">' + esc(t('worksEyebrow')) + '</p><h2 tabindex="-1">' + esc(t('worksTitle')) + '</h2><p>' + esc(t('worksIntro')) + '</p><div class="project-list">' + projectRows('project-row') + '</div>';
    } else if (page === 'about') {
      html = '<p class="eyebrow">' + esc(t('aboutEyebrow')) + '</p><h2 tabindex="-1">' + esc(t('aboutTitle')) + '</h2><p>' + esc(t('aboutP1')) + '</p><p>' + esc(t('aboutP2')) + '</p><div class="actions">' + link('https://github.com/frankxue831',t('github'),true) + link('https://www.frankxue.dev/notes/',t('notes')) + '</div>';
    } else if (page === 'contact') {
      html = '<p class="eyebrow">' + esc(t('contactEyebrow')) + '</p><h2 tabindex="-1">' + esc(t('contactTitle')) + '</h2><p>' + esc(t('contactP1')) + '</p><p>' + esc(t('contactP2')) + '</p><div class="actions">' + link('https://github.com/frankxue831?tab=repositories',t('githubRepos'),true) + link('https://www.linkedin.com/in/fengxiang-xue-561879141','LinkedIn') + '</div>';
    } else if (projects[page]) {
      const project = projects[page], content = project[state.lang];
      const preview = page === 'crypto' && window.FrankCryptoNote ? window.FrankCryptoNote.render(state.lang) : '<div class="project-motif" aria-hidden="true">' + project.motif + '</div>';
      html = '<p class="eyebrow">' + esc(project.kind) + '</p><h2 tabindex="-1"' + (project.name.length > 16 ? ' class="long-title"' : '') + '>' + esc(project.name) + '</h2><p>' + esc(content.intro) + '</p>' + preview + '<p>' + esc(content.detail) + '</p><p class="project-status">' + esc(content.status) + '</p><div class="actions">' + link(content.demo,content.cta,true) + link(project.source,t('source')) + '</div><p class="project-note">' + esc(content.note) + '</p>';
      if (project.case && project.case !== content.demo) html += '<a class="subtle-link" href="' + esc(project.case) + '" target="_blank" rel="noopener noreferrer">' + esc(t('readCase')) + '</a>';
      html += projectPager(page);
    }
    $('readerContent').innerHTML = html;
    document.querySelectorAll('[data-page]').forEach(button => button.classList.toggle('active', button.dataset.page === (projects[page] ? 'works' : page)));
  }
  function openReader(page, focus = true) {
    if (!['works','about','contact',...Object.keys(projects)].includes(page)) return;
    if (!state.page) state.returnFocus = document.activeElement;
    if (page === 'works' || projects[page]) setCabinet(true);
    state.page = page;
    renderReader();
    $('reader').inert = false;
    $('reader').setAttribute('aria-hidden','false');
    $('reader').classList.add('is-open');
    document.body.classList.add('reader-open');
    $('readerScrim').hidden = false;
    $('cabinet').inert = true;
    $('welcome').inert = true;
    $('readerScroll').scrollTop = 0;
    if (focus) $('readerContent').querySelector('h2')?.focus({ preventScroll: true });
  }
  function closeReader() {
    if (!state.page) return;
    state.page = null;
    $('reader').classList.remove('is-open');
    document.body.classList.remove('reader-open');
    $('readerScrim').hidden = true;
    $('cabinet').inert = false;
    $('welcome').inert = false;
    const focusTarget = state.returnFocus?.isConnected ? state.returnFocus : $('cabinetCaption');
    focusTarget.focus({ preventScroll: true });
    $('reader').inert = true;
    $('reader').setAttribute('aria-hidden','true');
    document.querySelectorAll('[data-page]').forEach(button => button.classList.remove('active'));
    announce(t('room'));
  }
  function applyMotion() {
    const off = state.motionOff || motionPreference.matches;
    document.documentElement.classList.toggle('quiet', off);
    $('motionButton').setAttribute('aria-pressed',String(off));
    $('motionButton').disabled = motionPreference.matches;
    $('motionText').textContent = t(motionPreference.matches ? 'motionSystem' : off ? 'motionOff' : 'motionOn');
  }
  function applyTheme() {
    const theme = themePreference === 'auto' ? (colorPreference.matches ? 'night' : 'day') : themePreference;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.themePreference = themePreference;
    document.querySelector('meta[name="theme-color"]').content = theme === 'night' ? '#111a1c' : '#d9d3c8';
    $('themeText').textContent = t(theme === 'night' ? 'themeNight' : 'themeDay');
    $('themeTrigger').setAttribute('aria-label', t('themeLabel') + ': ' + $('themeText').textContent + ', ' + t(themePreference === 'auto' ? 'themeAuto' : 'themeManual'));
    $('themeIconPath').setAttribute('d', themeIcons[theme]);
    $('sceneImage').alt = t(theme === 'night' ? 'sceneAltNight' : 'sceneAltDay');
    document.querySelectorAll('input[name="theme-preference"]').forEach(input => { input.checked = input.value === themePreference; });
  }
  function setThemePreference(preference) {
    if (!['auto', 'day', 'night'].includes(preference)) return;
    themePreference = preference;
    try { localStorage.setItem(themeStorageKey, preference); } catch (_) {}
    applyTheme();
  }
  function renderLanguage() {
    const readerScrollTop = $('readerScroll').scrollTop;
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = state.lang === 'zh' ? 'Frank Xue · 一间工作室' : 'Frank Xue · A quiet room';
    document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
    $('languageButton').textContent = state.lang === 'zh' ? 'EN' : '中';
    $('languageButton').setAttribute('aria-label',state.lang === 'zh' ? 'Switch to English' : '切换到中文');
    $('homeButton').setAttribute('aria-label','Frank Xue, ' + t('returnToRoom'));
    $('mainNav').setAttribute('aria-label',t('mainNav'));
    $('scene').setAttribute('aria-label',t('roomName'));
    $('reader').setAttribute('aria-label',t('readerName'));
    $('archive').setAttribute('aria-label',t('selectedWork'));
    $('closeReader').setAttribute('aria-label',t('returnToRoom'));
    $('readerScrim').setAttribute('aria-label',t('returnToRoom'));
    $('shutter').setAttribute('aria-label',t('openCabinet'));
    $('skipLink').textContent = t('browseWork');
    $('archiveProjects').innerHTML = projectRows('archive-item');
    $('cabinetCaptionText').textContent = t(state.cabinetOpen ? 'closeCabinet' : 'openCabinet');
    renderEntry();
    applyTheme();
    applyMotion();
    if (state.page) {
      renderReader();
      $('readerScroll').scrollTop = readerScrollTop;
    }
  }
  document.addEventListener('click', event => {
    const project = event.target.closest('[data-project]');
    const page = event.target.closest('[data-page]');
    if (project) openReader(project.dataset.project);
    else if (page) openReader(page.dataset.page);
  });
  $('shutter').addEventListener('click', () => setCabinet(true,true));
  $('cabinetCaption').addEventListener('click', () => setCabinet(!state.cabinetOpen,true));
  $('welcomeWork').addEventListener('click', () => state.cabinetOpen ? openReader('works') : setCabinet(true,true));
  for (const type of ['pointerenter','focus']) $('welcomeWork').addEventListener(type, () => {
    if (!state.cabinetOpen) $('cabinet').classList.add('is-guided');
  });
  for (const type of ['pointerleave','blur']) $('welcomeWork').addEventListener(type, () => $('cabinet').classList.remove('is-guided'));
  $('readerBack').addEventListener('click', () => openReader('works'));
  $('closeReader').addEventListener('click', closeReader);
  $('readerScrim').addEventListener('click', closeReader);
  $('homeButton').addEventListener('click', closeReader);
  $('skipLink').addEventListener('click', event => { event.preventDefault(); openReader('works'); });
  $('languageButton').addEventListener('click', () => { state.lang = state.lang === 'zh' ? 'en' : 'zh'; renderLanguage(); });
  $('motionButton').addEventListener('click', () => { state.motionOff = !state.motionOff; applyMotion(); });
  $('themeControl').addEventListener('change', event => {
    if (event.target.matches('input[name="theme-preference"]')) setThemePreference(event.target.value);
  });
  document.addEventListener('click', event => {
    if ($('themeControl').open && !$('themeControl').contains(event.target)) $('themeControl').open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if ($('themeControl').open) {
      $('themeControl').open = false;
      $('themeTrigger').focus({ preventScroll: true });
      event.preventDefault();
    } else if (state.page) closeReader();
  });
  colorPreference.addEventListener('change', () => { if (themePreference === 'auto') applyTheme(); });
  window.addEventListener('storage', event => {
    if (event.key !== themeStorageKey && event.key !== null) return;
    const preference = event.newValue;
    themePreference = preference === 'day' || preference === 'night' ? preference : 'auto';
    applyTheme();
  });
  motionPreference.addEventListener('change',applyMotion);
  window.addEventListener('resize',fitScene);
  fitScene();
  renderLanguage();
})();
