/* =========================================================
   SIADENT | interakcije i animacije (GSAP + ScrollTrigger + SplitText + Lenis)
   ========================================================= */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  const nav = document.getElementById('nav');

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Mobilni meni ---------- */
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
    toggle.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
    menu.hidden = !open;
    if (open && hasGsap && !reduceMotion) {
      gsap.from(menu.querySelectorAll('nav a, .btn'), { y: 14, autoAlpha: 0, duration: .4, stagger: .04, ease: 'power3.out' });
    }
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });

  /* ---------- Status "otvoreno sada" (vreme u Beogradu) ---------- */
  const HOURS = { 1: [13, 20], 2: [9, 16], 3: [13, 20], 4: [13, 20], 5: [9, 16], 6: [9, 14] };
  (function updateStatus() {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Belgrade', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const now = +get('hour') + +get('minute') / 60;
    document.querySelectorAll('#schedule li').forEach((li) => li.classList.toggle('is-today', +li.dataset.day === day));
    const el = document.getElementById('openStatus');
    const text = el.querySelector('.status__text');
    const h = HOURS[day];
    if (h && now >= h[0] && now < h[1]) {
      el.className = 'status is-open';
      text.textContent = `Otvoreno sada, do ${h[1]}:00`;
    } else {
      el.className = 'status is-closed';
      text.textContent = 'Trenutno zatvoreno. Za hitna stanja pozovite.';
    }
  })();

  /* ---------- Spotlight na bento karticama (21st.dev bento-grid) ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.bento-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--x', `${e.clientX - r.left}px`);
        card.style.setProperty('--y', `${e.clientY - r.top}px`);
      });
    });
  }

  /* Fallback bez GSAP-a ili uz smanjeno kretanje */
  if (!hasGsap || reduceMotion) {
    root.classList.remove('js');
    setupAnchors(null);
    setupNav(null);
    document.querySelectorAll('[data-marquee] .marquee__row').forEach((r) => { r.style.flexWrap = 'wrap'; r.style.width = '100%'; r.style.justifyContent = 'center'; });
    document.querySelectorAll('[data-count]').forEach((el) => { el.textContent = el.dataset.count; });
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'power3.out' });

  /* ---------- Lenis smooth scroll ---------- */
  let lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  setupAnchors(lenis);
  setupNav(lenis);

  document.fonts.ready.then(init);

  function init() {
    /* ---------- SplitText naslovi ---------- */
    const splitHeading = (el) => {
      const split = SplitText.create(el, { type: 'lines,words', linesClass: 'split-line', mask: 'lines', autoSplit: true });
      gsap.set(el, { visibility: 'visible' });
      return split;
    };

    /* ---------- Hero intro ---------- */
    const heroTitle = document.querySelector('.hero__title');
    const heroSplit = splitHeading(heroTitle);
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from(heroSplit.lines, { yPercent: 110, duration: 1.2, stagger: .09 })
      .fromTo('[data-hero-item]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, stagger: .1 }, '-=0.95')
      .fromTo('[data-hero-media]', { autoAlpha: 0, clipPath: 'inset(18% 8% 0% 8% round 32px)' }, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.5, ease: 'expo.inOut' }, '-=0.9')
      .from('[data-hero-media] .hero__img', { scale: 1.2, duration: 1.8 }, '<')
      .from('[data-float]', { autoAlpha: 0, y: 30, scale: .9, duration: .9, stagger: .12, ease: 'back.out(1.6)' }, '-=0.7');

    /* Hero parallax */
    gsap.fromTo('[data-parallax] .hero__img', { yPercent: -5 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: '.hero__media', start: 'top 60%', end: 'bottom top', scrub: true },
    });
    gsap.to('.float-card--rating', { y: -40, ease: 'none', scrollTrigger: { trigger: '.hero__media', start: 'top 60%', end: 'bottom top', scrub: true } });
    gsap.to('.float-card--doc', { y: -70, ease: 'none', scrollTrigger: { trigger: '.hero__media', start: 'top 60%', end: 'bottom top', scrub: true } });
    gsap.to('.blob--1', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* ---------- Naslovi sekcija ---------- */
    document.querySelectorAll('[data-split]').forEach((el) => {
      if (el === heroTitle) return;
      const s = splitHeading(el);
      gsap.from(s.lines, { yPercent: 110, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
    });

    /* ---------- Generički reveal ---------- */
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      gsap.from(el, { autoAlpha: 0, y: 28, duration: 1, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    document.querySelectorAll('[data-stagger]').forEach((el) => {
      gsap.from(el.children, { autoAlpha: 0, y: 26, duration: .9, stagger: .08, scrollTrigger: { trigger: el, start: 'top 85%' } });
    });
    document.querySelectorAll('[data-reveal-scale]').forEach((el) => {
      gsap.from(el, { autoAlpha: 0, y: 50, scale: .95, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
    });
    document.querySelectorAll('[data-reveal-clip]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 32px)' }, { clipPath: 'inset(0% -20% -20% -20% round 32px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 80%' } });
      gsap.from(el.querySelector('.about__badge'), { autoAlpha: 0, x: 40, duration: 1, delay: .8, ease: 'back.out(1.4)', scrollTrigger: { trigger: el, start: 'top 80%' } });
    });

    /* ---------- Bento: stagger (ui-ux-pro-max "Stagger List" preset) ---------- */
    gsap.from('[data-bento] .bento-card', {
      opacity: 0, scale: .92, y: 30, duration: .7,
      stagger: { each: .07, from: 'start', grid: 'auto' }, ease: 'back.out(1.4)',
      scrollTrigger: { trigger: '[data-bento]', start: 'top 80%' },
    });

    /* ---------- Koraci ---------- */
    document.querySelectorAll('[data-step]').forEach((step) => {
      gsap.from(step, { autoAlpha: 0, x: 60, rotate: 2, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: step, start: 'top 85%' } });
      gsap.from(step.querySelector('.step__num'), { textContent: 0, duration: 1, snap: { textContent: 1 }, scrollTrigger: { trigger: step, start: 'top 85%' },
        onUpdate() { this.targets()[0].textContent = String(Math.round(this.targets()[0].textContent)).padStart(2, '0'); } });
    });

    /* ---------- Brojači ---------- */
    document.querySelectorAll('[data-count]').forEach((el) => {
      const obj = { v: 0 };
      gsap.to(obj, { v: +el.dataset.count, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' },
        onUpdate: () => { el.textContent = Math.round(obj.v); } });
    });

    /* ---------- Raspored: iscrtavanje linija ---------- */
    gsap.from('.schedule__line', { scaleX: 0, transformOrigin: 'left center', duration: 1, stagger: .06, ease: 'power2.out', scrollTrigger: { trigger: '#schedule', start: 'top 80%' } });

    /* ---------- Footer reč ---------- */
    gsap.from('.footer__word', { yPercent: 40, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.footer__word', start: 'top bottom' } });

    /* ---------- Marquee recenzija (21st.dev testimonials marquee) ---------- */
    const loops = [];
    document.querySelectorAll('[data-marquee] .marquee__row').forEach((row) => {
      const track = row.querySelector('.marquee__track');
      const clone = track.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      row.appendChild(clone);
      // dodatni klon za šire ekrane
      const clone2 = clone.cloneNode(true);
      row.appendChild(clone2);
      const dir = +row.dataset.dir;
      const w = () => track.offsetWidth;
      const tween = gsap.fromTo(row, { x: dir < 0 ? 0 : () => -w() }, { x: dir < 0 ? () => -w() : 0, duration: 38, ease: 'none', repeat: -1, invalidateOnRefresh: true });
      loops.push(tween);
      row.addEventListener('pointerenter', () => gsap.to(tween, { timeScale: .15, duration: .6 }));
      row.addEventListener('pointerleave', () => gsap.to(tween, { timeScale: 1, duration: .6 }));
    });
    if (lenis) {
      lenis.on('scroll', ({ velocity }) => {
        const boost = 1 + Math.min(Math.abs(velocity) / 12, 3);
        loops.forEach((t) => gsap.to(t, { timeScale: boost, duration: .3, overwrite: true, onComplete: () => gsap.to(t, { timeScale: 1, duration: 1 }) }));
      });
    }

    /* ---------- Magnetno dugme ---------- */
    if (window.matchMedia('(hover: hover)').matches) {
      document.querySelectorAll('.magnetic').forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: .5, ease: 'power3.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: .5, ease: 'power3.out' });
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * .25);
          yTo((e.clientY - r.top - r.height / 2) * .35);
        });
        btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
      });
    }

    ScrollTrigger.refresh();
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- Anchor linkovi kroz Lenis ---------- */
  function setupAnchors(lenisInstance) {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const offset = -(nav.offsetHeight - 1);
        if (lenisInstance) lenisInstance.scrollTo(target, { offset, duration: 1.4 });
        else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: reduceMotion ? 'auto' : 'smooth' });
        history.replaceState(null, '', id);
      });
    });
  }

  /* ---------- Navigacija: senka, skrivanje, aktivni link ---------- */
  function setupNav(lenisInstance) {
    let last = 0;
    const links = [...document.querySelectorAll('.nav__links a')];
    const sections = links.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > 10);
      const menuOpen = !document.getElementById('mobileMenu').hidden;
      const delta = y - last;
      if (menuOpen || y < 400) nav.classList.remove('is-hidden');
      else if (Math.abs(delta) > 4) nav.classList.toggle('is-hidden', delta > 0);
      last = y;
      const mid = window.innerHeight * .35;
      let current = null;
      sections.forEach((s) => { if (s.getBoundingClientRect().top <= mid) current = s.id; });
      links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${current}`));
    };
    if (lenisInstance) lenisInstance.on('scroll', onScroll);
    else window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
