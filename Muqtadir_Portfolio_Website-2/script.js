const PORTRAIT_SRC = "assets/portrait.jpg";
  document.querySelectorAll('.pimg').forEach(img => img.src = PORTRAIT_SRC);

  // preloader
  const preloader = document.getElementById('preloader');
  const plFill = document.getElementById('plFill');
  requestAnimationFrame(() => { plFill.style.width = '100%'; });
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('hide');
      document.body.classList.remove('locked');
      runHeroIntro();
    }, 900);
  });

  function runHeroIntro(){
    document.querySelectorAll('.hero .reveal').forEach(el => el.classList.add('in'));
    document.getElementById('nameLine').classList.add('in');
    setTimeout(() => document.getElementById('line1').classList.add('in'), 120);
    setTimeout(() => document.getElementById('line2').classList.add('in'), 240);
  }

  // header + progress
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('progress-bar');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
    const h = document.documentElement;
    progressBar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
  }, { passive: true });

  // reveal on scroll
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => io.observe(el));

  // stack-card appear animation (photo-card equivalent "appear effect")
  const stackCardIo = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); stackCardIo.unobserve(e.target); } });
  }, { threshold: 0.2 });
  document.querySelectorAll('.stack-card').forEach(c => stackCardIo.observe(c));

  // tap-to-expand: reveal extra detail inside a card
  document.querySelectorAll('.stack-card').forEach(card => {
    const more = card.querySelector('.card-more');
    if (!more) return;
    card.addEventListener('click', () => {
      const isOpen = card.classList.contains('expanded');
      if (isOpen) {
        card.classList.remove('expanded');
        more.style.maxHeight = null;
      } else {
        card.classList.add('expanded');
        more.style.maxHeight = more.scrollHeight + 'px';
      }
    });
  });

  // sticky stack scroll effect: as the next card arrives, scale/dim the one it's covering
  function updateStacks(){
    document.querySelectorAll('.stack-wrap').forEach(wrap => {
      const cards = Array.from(wrap.querySelectorAll('.stack-card'));
      if (!cards.length || getComputedStyle(cards[0]).position !== 'sticky') return;
      const stickyTop = parseFloat(getComputedStyle(cards[0]).top) || 150;
      const vh = window.innerHeight;
      const slots = Array.from(wrap.querySelectorAll('.stack-slot'));
      slots.forEach((slot, i) => {
        if (i === 0) return;
        const rect = slot.getBoundingClientRect();
        const raw = 1 - Math.min(Math.max((rect.top - stickyTop) / (vh - stickyTop), 0), 1);
        const prev = cards[i - 1];
        prev.style.transform = `translateY(${-raw * 16}px) scale(${1 - raw * 0.07})`;
        prev.style.filter = `brightness(${1 - raw * 0.2})`;
      });
    });
  }
  window.addEventListener('scroll', () => requestAnimationFrame(updateStacks), { passive: true });
  window.addEventListener('resize', updateStacks);
  updateStacks();

  // hero photo scroll parallax
  const heroCollage = document.querySelector('.hero-collage');
  function parallaxHero(){
    if (!heroCollage) return;
    const y = Math.min(window.scrollY, 700);
    heroCollage.style.transform = `translateY(${y * 0.1}px)`;
  }
  window.addEventListener('scroll', () => requestAnimationFrame(parallaxHero), { passive: true });

  // process fill line
  const processTrack = document.getElementById('processTrack');
  const processFill = document.getElementById('processFill');
  const steps = document.querySelectorAll('.process-step');
  const pio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        processFill.style.width = '88%';
        steps.forEach((s, i) => setTimeout(() => s.classList.add('in'), i * 260));
        pio.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  if (processTrack) pio.observe(processTrack);

  // smooth anchors
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); window.scrollTo({ top: target.offsetTop - 60, behavior: 'smooth' }); }
    });
  });

  // FAQ accordion
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    const answer = item.querySelector('.faq-a');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(o => {
        o.classList.remove('open');
        o.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!isOpen) { item.classList.add('open'); answer.style.maxHeight = answer.scrollHeight + 'px'; }
    });
  });

  // animated counters
  const counters = document.querySelectorAll('.stat-num');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const dur = 1400;
        const start = performance.now();
        function tick(now) {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(eased * target) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        cio.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => cio.observe(c));

  // custom cursor
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mx = 0, my = 0, rx = 0, ry = 0;
  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
  });
  (function loop(){
    rx += (mx - rx) * 0.15; ry += (my - ry) * 0.15;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll('a, button, .stack-card, #tiltPhoto').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('big'));
    el.addEventListener('mouseleave', () => ring.classList.remove('big'));
  });

  // magnetic buttons
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
  });

  // tilt on service/project cards + about photo
  document.querySelectorAll('.tilt-card, #tiltPhoto').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-3px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = 'perspective(700px) rotateY(0) rotateX(0) translateY(0)'; });
  });

  // parallax float shapes
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    document.querySelectorAll('.fs1').forEach(s => s.style.transform = `translateY(${y * 0.08}px)`);
    document.querySelectorAll('.fs2').forEach(s => s.style.transform = `translateY(${-y * 0.05}px)`);
  }, { passive: true });
