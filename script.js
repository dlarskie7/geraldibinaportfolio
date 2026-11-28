// Gerald Ibina — portfolio interactions. No dependencies.
(() => {
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const EMAIL = 'geraldibina31@gmail.com';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $$('.js-kbd').forEach((k) => { k.textContent = isMac ? '⌘K' : 'Ctrl K'; });

  /* ---------- Theme ---------- */
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const theme = () => root.dataset.theme || (systemDark.matches ? 'dark' : 'light');
  const syncTheme = () => {
    const t = theme();
    $$('.js-theme-label').forEach((l) => { l.textContent = t === 'dark' ? 'Light' : 'Dark'; });
    $$('.js-theme').forEach((b) => { b.dataset.mode = t; b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); });
    $$('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', t === 'dark' ? '#0C0C0C' : '#F2F2EE'));
  };
  const toggleTheme = () => {
    root.dataset.theme = theme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    syncTheme();
  };
  $$('.js-theme').forEach((b) => b.addEventListener('click', toggleTheme));
  systemDark.addEventListener?.('change', syncTheme);
  syncTheme();

  /* ---------- Mobile sheet ---------- */
  const menuBtn = $('.js-menu');
  const sheet = $('#sheet');
  const setSheet = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    $('.js-menu-label', menuBtn).textContent = open ? 'Close' : 'Menu';
    $('.js-menu-ico', menuBtn).setAttribute('href', open ? '#i-close' : '#i-menu');
    sheet.hidden = !open;
    root.classList.toggle('menu-open', open); // lock page scroll behind the full-screen menu
    syncDock();
  };
  menuBtn.addEventListener('click', () => setSheet(sheet.hidden));
  $$('a', sheet).forEach((a) => a.addEventListener('click', () => setSheet(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) setSheet(false); });

  /* ---------- Current section in nav ---------- */
  const navLinks = $$('.top__nav a, .sheet__list a').filter((a) => a.getAttribute('href').startsWith('#'));
  const navObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  [...new Set(navLinks.map((a) => a.getAttribute('href')))].forEach((h) => { const s = $(h); if (s) navObs.observe(s); });

  /* ---------- Mobile contact dock: shown between the intro and the Contact section ---------- */
  const dock = $('.dock');
  let pastIntro = false, atContact = false;
  function syncDock() { dock?.classList.toggle('is-on', pastIntro && !atContact && sheet.hidden); }
  new IntersectionObserver(([e]) => { pastIntro = !e.isIntersecting && e.boundingClientRect.top < 0; syncDock(); }).observe($('.intro'));
  new IntersectionObserver(([e]) => { atContact = e.isIntersecting; syncDock(); }, { rootMargin: '0px 0px -20% 0px' }).observe($('#contact'));
  addEventListener('scroll', () => { if (scrollY < 200) navLinks.forEach((a) => a.classList.remove('is-current')); }, { passive: true });

  /* ---------- Reveal ---------- */
  const rv = $$('.rv');
  if (reduceMotion || !('IntersectionObserver' in window)) rv.forEach((el) => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    rv.forEach((el) => io.observe(el));
  }

  /* ---------- Clock ---------- */
  const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' });
  const tick = () => $$('.js-clock').forEach((c) => { c.textContent = fmt.format(new Date()); });
  tick(); setInterval(tick, 20000);

  /* ---------- Work index: accordion rows with auto-scrolling previews ---------- */
  const rows = $$('.row');
  const measure = (row) => {
    const view = $('.frame__view', row);
    const img = $('.frame__img', row);
    if (!view || !img || !view.clientWidth) return; // private systems have no screenshot
    const ratio = (img.naturalHeight || +img.getAttribute('height')) / (img.naturalWidth || +img.getAttribute('width'));
    const overflow = view.clientWidth * ratio - view.clientHeight;
    const scrollable = overflow > 40 && !reduceMotion;
    row.style.setProperty('--dist', `${-Math.max(0, overflow)}px`);
    row.style.setProperty('--dur', `${Math.max(4, overflow / 120).toFixed(1)}s`);
    row.toggleAttribute('data-scrollable', scrollable);
  };
  const setRow = (row, open) => {
    row.classList.toggle('is-open', open);
    $('.row__head', row).setAttribute('aria-expanded', String(open));
    if (open) {
      const img = loadShot(row);
      if (!img) return;
      requestAnimationFrame(() => measure(row));
      img.addEventListener('load', () => measure(row), { once: true });
    }
  };
  // Full-page screenshots are heavy, so they load only when a project is hovered or opened.
  const loadShot = (row) => {
    const img = $('.frame__img', row);
    if (img && img.dataset.src && !img.getAttribute('src')) img.src = img.dataset.src;
    return img;
  };
  rows.forEach((row) => $('.row__head', row).addEventListener('pointerenter', () => loadShot(row), { once: true }));
  // Opens one row (closing the rest); once the panels settle, brings the row's header into view.
  const openOnly = (row, open = true) => {
    const shiftAbove = rows.some((r) => r !== row && r.classList.contains('is-open') && r.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING);
    rows.forEach((r) => { if (r !== row) setRow(r, false); });
    setRow(row, open);
    if (open) setTimeout(() => {
      const top = $('.row__head', row).getBoundingClientRect().top;
      if (shiftAbove || top < 60 || top > innerHeight * 0.6) row.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }, 560);
  };
  rows.forEach((row) => {
    $('.row__head', row).addEventListener('click', () => { openOnly(row, !row.classList.contains('is-open')); hidePeek(); });
  });
  addEventListener('resize', () => rows.filter((r) => r.classList.contains('is-open')).forEach(measure));
  // Touch screens have no hover preview, so show the first project straight away.
  // (On touch screens each row shows a thumbnail, so all rows start closed.)

  /* ---------- Filters ---------- */
  const filters = $$('.filter');
  const applyFilter = (f) => {
    filters.forEach((b) => { const on = b.dataset.filter === f; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    $('.filter.is-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // keep the chip visible when the row scrolls sideways
    let firstVisible = null;
    rows.forEach((r) => {
      r.hidden = f !== 'all' && !r.dataset.tags.split(' ').includes(f);
      if (!r.hidden && !firstVisible) firstVisible = r;
    });
    const openVisible = rows.find((r) => !r.hidden && r.classList.contains('is-open'));
    if (!openVisible && firstVisible) { rows.forEach((r) => setRow(r, false)); setRow(firstVisible, true); }
  };
  filters.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  $$('.js-filter-link').forEach((a) => a.addEventListener('click', () => applyFilter(a.dataset.filter)));

  /* ---------- Hover peek (mouse only) ---------- */
  const peek = $('.peek');
  const peekImg = $('img', peek);
  let px = 0, py = 0, tx = 0, ty = 0, peeking = false, raf = 0;
  const hidePeek = () => { peeking = false; peek.classList.remove('is-on'); };
  if (finePointer && !reduceMotion) {
    const loop = () => {
      tx += (px - tx) * 0.18; ty += (py - ty) * 0.18;
      const w = peek.offsetWidth, h = peek.offsetHeight;
      const x = Math.min(tx + 28, innerWidth - w - 16);
      const y = Math.max(16, Math.min(ty - h / 2, innerHeight - h - 16));
      peek.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = peeking ? requestAnimationFrame(loop) : 0;
    };
    rows.forEach((row) => {
      const head = $('.row__head', row);
      head.addEventListener('pointerenter', (e) => {
        if (row.classList.contains('is-open') || !row.dataset.peek) return;
        if (!peeking) { tx = px = e.clientX; ty = py = e.clientY; }
        peekImg.src = row.dataset.peek;
        peeking = true; peek.classList.add('is-on', 'has-img');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      head.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; });
      head.addEventListener('pointerleave', hidePeek);
    });
    addEventListener('scroll', hidePeek, { passive: true });
  }

  /* ---------- Copy email ---------- */
  const copyEmail = async () => { try { await navigator.clipboard.writeText(EMAIL); return true; } catch (e) { return false; } };
  $$('.js-copy').forEach((btn) => btn.addEventListener('click', async () => {
    const label = $('.js-copy-label', btn);
    label.textContent = (await copyEmail()) ? 'Copied' : EMAIL;
    setTimeout(() => { label.textContent = 'Copy address'; }, 2000);
  }));

  /* ---------- Quick menu (Ctrl/⌘ K or /) ---------- */
  const dialog = $('.cmdk');
  const input = $('.cmdk__input', dialog);
  const list = $('.cmdk__list', dialog);
  const scrollToEl = (sel) => () => $(sel)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  const openUrl = (url) => () => window.open(url, '_blank', 'noopener');
  const openProject = (row) => () => { applyFilter('all'); openOnly(row, true); };
  const actions = [
    { group: 'Sections', label: 'Selected work', hint: '#work', run: scrollToEl('#work') },
    { group: 'Sections', label: 'Capabilities', hint: '#capabilities', run: scrollToEl('#capabilities') },
    { group: 'Sections', label: 'Experience', hint: '#experience', run: scrollToEl('#experience') },
    { group: 'Sections', label: 'Education', hint: '#education', run: scrollToEl('#education') },
    { group: 'Sections', label: 'Contact', hint: '#contact', run: scrollToEl('#contact') },
    ...rows.map((r) => ({
      group: 'Projects', label: $('.row__name', r).firstChild.textContent.trim(),
      hint: $('.frame__bar span', r)?.textContent || 'private system', keywords: r.dataset.tags, run: openProject(r),
    })),
    { group: 'Filter', label: 'Only custom systems', hint: 'filter', run: () => { applyFilter('custom'); scrollToEl('#work')(); } },
    { group: 'Filter', label: 'Only Shopify projects', hint: 'filter', run: () => { applyFilter('shopify'); scrollToEl('#work')(); } },
    { group: 'Filter', label: 'Only WordPress projects', hint: 'filter', run: () => { applyFilter('wordpress'); scrollToEl('#work')(); } },
    { group: 'Links', label: 'Résumé', hint: 'resume.html', run: () => { location.href = 'resume.html'; } },
    { group: 'Links', label: 'Résumé (PDF)', hint: 'pdf', run: openUrl('assets/Gerald-Ibina-Resume.pdf') },
    { group: 'Links', label: 'LinkedIn', hint: 'in/gerald-ibina', run: openUrl('https://www.linkedin.com/in/gerald-ibina/') },
    { group: 'Links', label: 'GitHub', hint: 'dlarskie7', run: openUrl('https://github.com/dlarskie7') },
    { group: 'Contact', label: 'Copy email address', hint: EMAIL, run: copyEmail },
    { group: 'Contact', label: 'Write an email', hint: 'mailto', run: () => { location.href = `mailto:${EMAIL}?subject=Project%20inquiry`; } },
    { group: 'Settings', label: 'Switch light / dark', hint: 'theme', run: toggleTheme },
  ];
  let shown = actions, active = 0, lastPtr = '';
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const paint = () => {
    $$('.cmdk__item', list).forEach((el) => el.setAttribute('aria-selected', String(+el.dataset.i === active)));
    const cur = $(`#cmdk-${active}`, list);
    if (cur) { input.setAttribute('aria-activedescendant', cur.id); cur.scrollIntoView({ block: 'nearest' }); }
  };
  const render = () => {
    const q = norm(input.value.trim());
    shown = actions.filter((a) => !q || norm(`${a.label} ${a.hint} ${a.group} ${a.keywords || ''}`).includes(q));
    active = Math.min(active, Math.max(0, shown.length - 1));
    list.replaceChildren();
    if (!shown.length) { const li = document.createElement('li'); li.className = 'cmdk__empty'; li.textContent = 'No match. Try “work”, “shopify” or “email”.'; list.append(li); return; }
    let group = '';
    shown.forEach((a, i) => {
      if (a.group !== group) { group = a.group; const g = document.createElement('li'); g.className = 'cmdk__group'; g.setAttribute('role', 'presentation'); g.textContent = group; list.append(g); }
      const li = document.createElement('li');
      li.className = 'cmdk__item'; li.id = `cmdk-${i}`; li.dataset.i = i; li.setAttribute('role', 'option');
      const l = document.createElement('span'); l.textContent = a.label;
      const h = document.createElement('span'); h.className = 'cmdk__hint'; h.textContent = a.hint;
      li.append(l, h);
      li.addEventListener('mousemove', (e) => {
        const key = `${e.clientX},${e.clientY}`; // ignore synthetic moves when the list re-renders under a still mouse
        if (key === lastPtr) return; lastPtr = key;
        if (active !== i) { active = i; paint(); }
      });
      li.addEventListener('click', () => run(i));
      list.append(li);
    });
    paint();
  };
  const run = (i) => { const a = shown[i]; if (!a) return; dialog.close(); a.run(); };
  const openMenu = () => { if (dialog.open) return; input.value = ''; active = 0; render(); dialog.showModal(); input.focus(); };
  document.addEventListener('pointermove', (e) => { if (!dialog.open) lastPtr = `${e.clientX},${e.clientY}`; }, { passive: true });
  input.addEventListener('input', () => { active = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (!shown.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % shown.length; paint(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + shown.length) % shown.length; paint(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(active); }
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  $$('.js-cmdk-open').forEach((b) => b.addEventListener('click', openMenu));
  document.addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
    if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      dialog.open ? dialog.close() : openMenu();
    }
  });

  /* ---------- Colophon: initial page weight and load time, measured in this browser ---------- */
  const report = () => {
    const nav = performance.getEntriesByType('navigation')[0];
    if (!nav) return;
    // Only what the first view needed: resources that finished before the load event.
    const res = performance.getEntriesByType('resource').filter((r) => r.responseEnd <= nav.loadEventStart + 1);
    const all = [nav, ...res];
    const sent = all.reduce((s, r) => s + (r.transferSize || 0), 0);
    const size = all.reduce((s, r) => s + (r.encodedBodySize || 0), 0);
    const ms = nav.domContentLoadedEventEnd || nav.duration;
    $('.js-perf-size').textContent = sent > 2048 ? `${Math.round(sent / 1024)} KB` : `${Math.round(size / 1024)} KB (mostly from cache)`;
    $('.js-perf-time').textContent = ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`;
  };
  if (document.readyState === 'complete') setTimeout(report, 0);
  else addEventListener('load', () => setTimeout(report, 0));

  const y = $('.js-year'); if (y) y.textContent = new Date().getFullYear();
})();
