/* 313 Prints: interactions and scroll motion.
   Everything on the page is visible and usable without this file.
   Motion runs only when the visitor has not asked for reduced motion. */
{
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const head = $('#site-head');
  let smoother = null;

  /* ---------- scrolling helper: works with or without smooth scrolling ----------
     Near targets glide. Far targets cut: the page fades out, jumps, and fades back in,
     so a menu click doesn't fly through every section on the way. */
  let aim = null, aimT;
  const offset = () => head.offsetHeight + 8;
  const content = () => $('#smooth-content') || $('main');
  const jumpNow = el => {
    if (smoother) smoother.scrollTo(el, false, 'top ' + offset() + 'px');
    else scrollTo({ top: el.getBoundingClientRect().top + scrollY - offset(), behavior: 'instant' });
  };
  const scrollToEl = (el, focusEl) => {
    if (!el) return;
    const here = smoother ? smoother.scrollTop() : scrollY;
    const to = smoother ? smoother.offset(el, 'top ' + offset() + 'px') : el.getBoundingClientRect().top + scrollY - offset();
    const far = Math.abs(to - here) > innerHeight * 1.5;
    const g = window.gsap;
    let wait = 0;
    if (smoother) { aim = el; clearTimeout(aimT); aimT = setTimeout(() => { aim = null; }, 1500); }
    if (reduce.matches) jumpNow(el);
    else if (far && g) {
      const c = content(); wait = 420;
      g.to(c, { opacity: 0, duration: .16, ease: 'power1.in', onComplete: () => {
        jumpNow(el);
        g.to(c, { opacity: 1, duration: .32, ease: 'power2.out', delay: .04, clearProps: 'opacity' });
      } });
    }
    else if (smoother) { smoother.scrollTo(el, true, 'top ' + offset() + 'px'); wait = 700; }
    else { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); wait = 450; }
    if (focusEl) setTimeout(() => focusEl.focus({ preventScroll: true }), wait);
  };

  /* ---------- mobile menu ---------- */
  const menuBtn = $('.menu-btn'), panel = $('#nav-panel');
  menuBtn.hidden = false;
  const setMenu = open => { menuBtn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; head.classList.toggle('open', open); };
  menuBtn.addEventListener('click', () => setMenu(panel.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------- in-page links (nav, buttons, skip link) ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    setMenu(false);
    if (a.dataset.project) $('#f-type').value = a.dataset.project;
    const focusTarget = id === 'quote' ? $('#f-name') : (id === 'main' ? target : target.querySelector('h2,h1'));
    if (focusTarget && !focusTarget.hasAttribute('tabindex') && !/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(focusTarget.tagName)) focusTarget.setAttribute('tabindex', '-1');
    scrollToEl(id === 'top' ? document.body : target, id === 'top' ? null : focusTarget);
    history.replaceState(null, '', '#' + id);
  });

  /* ---------- header: see-through over the hero, solid after ---------- */
  const setSolid = () => head.classList.toggle('solid', (smoother ? smoother.scrollTop() : scrollY) > 40);
  addEventListener('scroll', setSolid, { passive: true });
  setSolid();

  /* ---------- current section in the nav ---------- */
  const links = $$('.nav-links a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.setAttribute('aria-current', String(a.hash === '#' + en.target.id)));
    }), { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'services', 'work', 'about', 'why', 'quote'].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- hero quote starter carries the project type into the job ticket ---------- */
  const qType = $('#f-type'), qName = $('#f-name');
  $('#starter').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#starter-type').value; if (v) qType.value = v;
    scrollToEl($('#quote'), qName);
    history.replaceState(null, '', '#quote');
  });
  const fromUrl = new URLSearchParams(location.search).get('project');
  if (fromUrl) qType.value = fromUrl;

  /* ---------- sample work viewer ---------- */
  const dlg = $('#viewer'), vImg = new Image(), vCap = $('#viewer-cap');
  $('#viewer-media').append(vImg);
  let opener = null;
  $$('.work-open').forEach(b => b.addEventListener('click', () => {
    const img = b.querySelector('img'), fig = b.closest('figure');
    vImg.src = b.dataset.full; vImg.alt = img.alt;
    vCap.textContent = fig.querySelector('b').textContent + '. Illustrative concept, not a customer project.';
    opener = b;
    if (dlg.showModal) { smoother && smoother.paused(true); dlg.showModal(); }
  }));
  $('#viewer-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { smoother && smoother.paused(false); opener && opener.focus({ preventScroll: true }); });

  /* ---------- job ticket: validate, then prepare a request to copy (nothing is sent) ---------- */
  const form = $('#qform'), result = $('#result'), out = $('#result-text');
  const rules = {
    'f-name': [v => v.trim().length > 0, 'Enter your name.'],
    'f-email': [v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), 'Enter an email address like name@example.com.'],
    'f-type': [v => v !== '', 'Choose a project type, or pick Something else.'],
    'f-qty': [() => true, ''],
    'f-desc': [v => v.trim().length >= 10, 'Describe the project in a sentence or two.']
  };
  const errId = { 'f-name': 'e-name', 'f-email': 'e-email', 'f-type': 'e-type', 'f-qty': 'e-qty', 'f-desc': 'e-desc' };
  const checkField = id => {
    const el = document.getElementById(id), [ok, msg] = rules[id], good = ok(el.value);
    el.setAttribute('aria-invalid', String(!good));
    document.getElementById(errId[id]).textContent = good ? '' : msg;
    return good;
  };
  Object.keys(rules).forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('blur', () => { if (el.value) checkField(id); });
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { if (el.getAttribute('aria-invalid') === 'true') checkField(id); });
  });
  /* email: offer a one-tap fix for common domain typos (gmail.con, gmial.com, ...) */
  const typos = { gmail: ['gmial', 'gmai', 'gamil', 'gmal', 'gnail', 'gmaill'], yahoo: ['yaho', 'yahooo', 'yhoo'], hotmail: ['hotmal', 'hotmial', 'hotmai', 'homail'], outlook: ['outlok', 'outloo', 'outllok'], icloud: ['iclod', 'icoud', 'icluod'] };
  const tlds = { con: 'com', cmo: 'com', co: 'com', vom: 'com', comm: 'com', om: 'com' };
  const emailEl = $('#f-email'), emailErr = $('#e-email');
  const suggest = v => {
    const m = /^([^\s@]+)@([^\s@.]+)\.([^\s@]+)$/.exec(v.trim()); if (!m) return null;
    let [, user, name, tld] = m; name = name.toLowerCase(); tld = tld.toLowerCase();
    let fixed = Object.keys(typos).find(k => typos[k].includes(name)) || name;
    if (Object.keys(typos).includes(fixed) && tlds[tld]) tld = tlds[tld];
    const out = `${user}@${fixed}.${tld}`;
    return out.toLowerCase() === v.trim().toLowerCase() ? null : out;
  };
  emailEl.addEventListener('blur', () => {
    if (emailEl.getAttribute('aria-invalid') === 'true') return;
    const s = suggest(emailEl.value); if (!s) return;
    emailErr.textContent = 'Did you mean ';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'fix'; b.textContent = s;
    b.addEventListener('click', () => { emailEl.value = s; emailErr.textContent = ''; emailEl.focus(); });
    emailErr.append(b, '?');
  });
  emailEl.addEventListener('input', () => { if (emailErr.querySelector('.fix')) emailErr.textContent = ''; });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(id => !checkField(id));
    if (bad.length) { document.getElementById(bad[0]).focus(); result.hidden = true; return; }
    const f = new FormData(form);
    out.textContent = `Quote request for 313 Prints\n\nName: ${f.get('name').trim()}\nEmail: ${f.get('email').trim()}\nProject type: ${f.get('project')}\nQuantity: ${f.get('quantity').trim() || 'Not sure yet'}\n\nProject description:\n${f.get('description').trim()}`;
    result.hidden = false; $('#copied').textContent = '';
    result.focus();
    window.ScrollTrigger && ScrollTrigger.refresh();
  });
  $('#copy-btn').addEventListener('click', async () => {
    const msg = $('#copied');
    try { await navigator.clipboard.writeText(out.textContent); msg.textContent = 'Copied.'; }
    catch { const r = document.createRange(); r.selectNodeContents(out); const s = getSelection(); s.removeAllRanges(); s.addRange(r); msg.textContent = 'Selected. Press Ctrl+C or Cmd+C to copy.'; }
  });

  /* ================= motion ================= */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger, window.ScrollSmoother);
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add({
      motion: '(prefers-reduced-motion: no-preference)',
      desk: '(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)',
      fine: '(pointer: fine)'
    }, ctx => {
      const { motion, desk, fine } = ctx.conditions;
      if (!motion) return;

      /* smooth scrolling, desktop pointers only (touch keeps native momentum) */
      if (desk && fine && window.ScrollSmoother) {
        smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: .7, effects: true, normalizeScroll: false });
        root.classList.add('smooth');
        ScrollTrigger.create({ start: 0, end: 'max', onUpdate: setSolid });
      }
      if (desk) root.classList.add('pinned');

      /* 1. hero: the title rises, the still opens, then drifts as you scroll */
      const film = $('#film'), filmImg = film.querySelector('img');
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
      intro.from('.hero h1 .mask span', { yPercent: 110, duration: .9, stagger: .08 })
           .from(film, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power4.inOut' }, .1)
           .from(filmImg, { scale: 1.22, duration: 1.5 }, .1)
           .from(['.film-cap', '.hero-row', '.slug'], { opacity: 0, y: 14, duration: .6, stagger: .06 }, .35);
      gsap.to(filmImg, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      /* 2. statement: words fill in as you read down */
      const st = $('#statement');
      const original = st.innerHTML;
      st.setAttribute('aria-label', st.textContent);
      st.innerHTML = st.textContent.split(' ').map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
      const cs = getComputedStyle(root);
      gsap.fromTo('#statement .w', { color: cs.getPropertyValue('--text-faint').trim() }, {
        color: cs.getPropertyValue('--text').trim(), ease: 'none', stagger: .1,
        scrollTrigger: { trigger: st, start: 'top 78%', end: 'bottom 42%', scrub: .6 }
      });
      ctx.add(() => () => { st.innerHTML = original; st.removeAttribute('aria-label'); });

      /* 3. services: pinned chapters with a counter, desktop only */
      if (desk) {
        const chapters = $$('.chapter'), n = chapters.length;
        const num = $('#ch-num'), bar = $('#ch-bar');
        gsap.set(chapters.slice(1), { autoAlpha: 0 });
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: '#ch-pin', start: 'top top', end: () => '+=' + (n - 1) * innerHeight * .55,
            pin: true, scrub: .5, anticipatePin: 1,
            snap: { snapTo: 'labels', duration: { min: .25, max: .7 }, delay: .05, ease: 'power2.inOut' },
            onUpdate: self => {
              const i = Math.min(n - 1, Math.round(self.progress * (n - 1)));
              num.textContent = (i + 1) + ' of ' + n;
              bar.style.setProperty('--p', ((i + 1) / n).toFixed(4));
            }
          }
        });
        tl.addLabel('c0');
        chapters.forEach((c, i) => {
          if (!i) return;
          const prev = chapters[i - 1];
          tl.set(c, { autoAlpha: 1 })
            .fromTo(c.querySelector('.ch-media'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 })
            .fromTo(c.querySelector('.ch-media img'), { scale: 1.18 }, { scale: 1, duration: 1 }, '<')
            .to(prev.querySelector('.ch-copy'), { autoAlpha: 0, y: -24, duration: .45 }, '<')
            .fromTo(c.querySelector('.ch-copy'), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: .55 }, '<.4')
            .set(prev, { autoAlpha: 0 })
            .addLabel('c' + i);
        });
      } else {
        $$('.ch-media img').forEach(img => gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom 40%', scrub: true } }));
      }

      /* 4. detail: zoom out of the halftone as it passes */
      gsap.fromTo('#macro-img', { scale: 1.6 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.macro', start: 'top 90%', end: 'bottom 30%', scrub: true } });

      /* 5. sample work: sideways track on desktop */
      if (desk) {
        const track = $('#track');
        const dist = () => Math.max(0, track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track.parentElement).paddingLeft || 0));
        const tween = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '#work-pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true }
        });
        /* keyboard: bring a focused card into view */
        track.addEventListener('focusin', e => {
          const fig = e.target.closest('.work'); if (!fig) return;
          const t = tween.scrollTrigger, d = dist(); if (!d) return;
          const p = Math.min(1, Math.max(0, (fig.offsetLeft - innerWidth * .2) / d));
          const y = t.start + p * (t.end - t.start);
          /* wait a frame so the browser's own scroll-to-focus has run first */
          requestAnimationFrame(() => smoother ? smoother.scrollTo(y, true) : scrollTo({ top: y, behavior: 'smooth' }));
        });
      } else {
        $$('.work').forEach(w => gsap.from(w, { opacity: 0, y: 16, duration: .7, ease: 'power2.out', scrollTrigger: { trigger: w, start: 'top 88%', toggleActions: 'play none none reverse' } }));
      }

      /* 7. why: rules draw across as each row arrives */
      $$('.promises li').forEach(li => {
        gsap.fromTo(li.querySelector('.rule'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 92%', end: 'top 62%', scrub: true } });
        gsap.from(li.querySelectorAll('svg,h3,p'), { opacity: 0, y: 12, duration: .7, stagger: .06, ease: 'power2.out', scrollTrigger: { trigger: li, start: 'top 82%', toggleActions: 'play none none reverse' } });
      });

      /* footer: the wordmark rises into place */
      gsap.from('.foot-mark', { yPercent: 70, ease: 'none', scrollTrigger: { trigger: '.site-foot', start: 'top bottom', end: 'top 35%', scrub: true } });

      /* with smooth scrolling, keep keyboard focus on screen */
      const onFocus = e => {
        if (!smoother || e.target.closest('#track')) return;
        const r = e.target.getBoundingClientRect();
        if (r.top < head.offsetHeight || r.bottom > innerHeight) smoother.scrollTo(e.target, false, 'center center');
        $('#smooth-wrapper').scrollTop = 0;
      };
      document.addEventListener('focusin', onFocus);

      /* land on a section when the page opens with a hash */
      if (location.hash.length > 1) {
        const t = document.getElementById(location.hash.slice(1));
        if (t) requestAnimationFrame(() => { ScrollTrigger.refresh(); jumpNow(t); });
      }

      return () => {
        document.removeEventListener('focusin', onFocus);
        root.classList.remove('smooth', 'pinned');
        smoother = null;
      };
    });

    addEventListener('load', () => ScrollTrigger.refresh());
    ScrollTrigger.addEventListener('refresh', () => { if (aim && smoother) smoother.scrollTo(aim, false, 'top ' + offset() + 'px'); });
  }
}
