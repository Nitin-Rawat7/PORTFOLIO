/* ── Global JS for Nitin Singh Rawat Portfolio ── */

gsap.registerPlugin(ScrollTrigger);

/* ═══════════════════════════════════════
   UTILITY
═══════════════════════════════════════ */
const qs = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];

/* ═══════════════════════════════════════
   NAV SCROLL STATE
═══════════════════════════════════════ */
const navbar = qs('#navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ═══════════════════════════════════════
   HERO ENTRANCE ANIMATION
═══════════════════════════════════════ */
(function heroEntrance() {
  const tl = gsap.timeline({ delay: .2 });
  tl.from('.hero-eyebrow',  { opacity: 0, y: 20, duration: .6, ease: 'power3.out' })
    .from('.hero-name .line', { opacity: 0, y: 40, stagger: .15, duration: .8, ease: 'power3.out' }, '-=.3')
    .from('.hero-title',     { opacity: 0, y: 20, duration: .5, ease: 'power2.out' }, '-=.3')
    .from('.hero-sub',       { opacity: 0, y: 20, duration: .5, ease: 'power2.out' }, '-=.3')
    .from('.hero-cta-group .btn-primary, .hero-cta-group .btn-ghost',
                             { opacity: 0, y: 20, stagger: .12, duration: .5, ease: 'power2.out' }, '-=.2')
    .from('.hero-scroll-hint',{ opacity: 0, duration: .6, ease: 'power2.out' }, '-=.2');
})();

/* ═══════════════════════════════════════
   SCROLL REVEAL — generic
═══════════════════════════════════════ */
gsap.utils.toArray('.skill-card').forEach((card, i) => {
  gsap.from(card, {
    opacity: 0, y: 40, duration: .7, delay: i * .08,
    ease: 'power3.out',
    scrollTrigger: { trigger: card, start: 'top 88%' }
  });
});

/* ═══════════════════════════════════════
   PROMPT 1 — TICKER TAPE (continuous auto-scroll + GSAP on scroll)
═══════════════════════════════════════ */
(function initTicker() {
  const track = qs('#tickerTrack');
  if (!track) return;

  // Clone content for seamless loop
  const clone = track.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  track.parentElement.appendChild(clone);

  const totalWidth = track.scrollWidth;

  // Auto-scroll tween
  const autoTween = gsap.to([track, clone], {
    x: `-=${totalWidth}`,
    duration: totalWidth / 80,   // speed: px per second
    ease: 'none',
    repeat: -1,
    modifiers: {
      x: gsap.utils.unitize(v => parseFloat(v) % totalWidth)
    }
  });

  // Pause on hover
  const outer = qs('#tickerOuter');
  outer.addEventListener('mouseenter', () => autoTween.pause());
  outer.addEventListener('mouseleave', () => autoTween.resume());

  // Drag to scrub
  let isDragging = false, startX = 0, startProgress = 0;
  outer.addEventListener('mousedown', e => {
    isDragging = true;
    startX = e.clientX;
    autoTween.pause();
  });
  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const delta = e.clientX - startX;
    gsap.set([track, clone], { x: `+=${delta * 0.5}` });
    startX = e.clientX;
  });
  window.addEventListener('mouseup', () => {
    if (isDragging) { isDragging = false; autoTween.resume(); }
  });

  // Scroll speed boost via ScrollTrigger
  ScrollTrigger.create({
    trigger: '#arsenal',
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: self => {
      const vel = self.getVelocity();
      if (Math.abs(vel) > 10) {
        gsap.to(autoTween, {
          timeScale: 1 + Math.min(Math.abs(vel) / 600, 4),
          duration: .3,
          ease: 'power2.out',
          overwrite: true,
          onComplete: () => gsap.to(autoTween, { timeScale: 1, duration: .8, ease: 'power2.inOut' })
        });
      }
    }
  });
})();

/* ═══════════════════════════════════════
   PROMPT 2 — CANVAS SHAPES (connecting on scroll)
═══════════════════════════════════════ */
(function initShapes() {
  const canvas = qs('#shapesCvs');
  if (!canvas) return;
  const ctx2 = canvas.getContext('2d');

  let W, H;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    W = canvas.width  = rect.width  * devicePixelRatio;
    H = canvas.height = rect.height * devicePixelRatio;
    ctx2.scale(devicePixelRatio, devicePixelRatio);
  }
  resize();
  window.addEventListener('resize', resize);

  // Shape definitions (normalized 0-1)
  const SHAPES = [
    { x: .5,  y: .5,  r: 12, label: 'AI',       color: '#a78bfa', isCenter: true },
    { x: .18, y: .25, r: 7,  label: 'RAG',       color: '#60a5fa' },
    { x: .78, y: .22, r: 7,  label: 'NLP',       color: '#34d399' },
    { x: .14, y: .68, r: 7,  label: 'LLM',       color: '#f59e0b' },
    { x: .82, y: .65, r: 7,  label: 'Voice',     color: '#f472b6' },
    { x: .5,  y: .12, r: 6,  label: 'FAISS',     color: '#60a5fa' },
    { x: .5,  y: .88, r: 6,  label: 'Agents',    color: '#34d399' },
    { x: .3,  y: .85, r: 5,  label: 'n8n',       color: '#f59e0b' },
    { x: .72, y: .87, r: 5,  label: 'FastAPI',   color: '#a78bfa' },
    { x: .08, y: .47, r: 5,  label: 'Python',    color: '#f472b6' },
    { x: .92, y: .45, r: 5,  label: 'Next.js',   color: '#60a5fa' },
  ];

  let progress = 0; // 0 → 1 driven by scroll

  // Floating offsets for ambient animation
  const offsets = SHAPES.map(() => ({
    ox: (Math.random() - .5) * 6,
    oy: (Math.random() - .5) * 6,
    speed: .4 + Math.random() * .6,
    phase: Math.random() * Math.PI * 2
  }));

  let animTime = 0;
  let rafId;

  function draw(t) {
    animTime = t * 0.001;
    const pw = W / devicePixelRatio;
    const ph = H / devicePixelRatio;

    ctx2.clearRect(0, 0, pw, ph);

    const cx = SHAPES[0].x * pw;
    const cy = SHAPES[0].y * ph;
    const centerR = SHAPES[0].r + progress * 28; // grow center

    // Draw connection lines first (behind shapes)
    for (let i = 1; i < SHAPES.length; i++) {
      const s = SHAPES[i];
      const o = offsets[i];
      const sx = s.x * pw + Math.sin(animTime * o.speed + o.phase) * o.ox;
      const sy = s.y * ph + Math.cos(animTime * o.speed + o.phase) * o.oy;

      ctx2.save();
      ctx2.globalAlpha = progress * 0.55;
      const grad = ctx2.createLinearGradient(cx, cy, sx, sy);
      grad.addColorStop(0, SHAPES[0].color);
      grad.addColorStop(1, s.color);
      ctx2.strokeStyle = grad;
      ctx2.lineWidth = 1.5 * progress;
      ctx2.setLineDash([6, 10]);
      ctx2.lineDashOffset = -animTime * 20;
      ctx2.beginPath();
      ctx2.moveTo(cx, cy);
      ctx2.lineTo(sx, sy);
      ctx2.stroke();
      ctx2.restore();
    }

    // Draw satellite shapes
    for (let i = 1; i < SHAPES.length; i++) {
      const s = SHAPES[i];
      const o = offsets[i];
      const sx = s.x * pw + Math.sin(animTime * o.speed + o.phase) * o.ox;
      const sy = s.y * ph + Math.cos(animTime * o.speed + o.phase) * o.oy;

      ctx2.save();
      // Glow
      ctx2.shadowColor = s.color;
      ctx2.shadowBlur = 8 + progress * 12;
      ctx2.globalAlpha = .5 + progress * .5;

      ctx2.beginPath();
      ctx2.arc(sx, sy, s.r + progress * 3, 0, Math.PI * 2);
      ctx2.fillStyle = s.color + '30';
      ctx2.fill();
      ctx2.strokeStyle = s.color;
      ctx2.lineWidth = 1.5;
      ctx2.stroke();
      ctx2.restore();

      // Label
      ctx2.save();
      ctx2.globalAlpha = .5 + progress * .5;
      ctx2.fillStyle = s.color;
      ctx2.font = `${500} ${9 + progress * 2}px Inter`;
      ctx2.textAlign = 'center';
      ctx2.textBaseline = 'middle';
      ctx2.fillText(s.label, sx, sy + s.r + 10 + progress * 2);
      ctx2.restore();
    }

    // Draw center (grows on scroll)
    ctx2.save();
    ctx2.shadowColor = SHAPES[0].color;
    ctx2.shadowBlur = 20 + progress * 40;

    // Outer pulse ring
    ctx2.beginPath();
    ctx2.arc(cx, cy, centerR + 10 + Math.sin(animTime * 2) * 5, 0, Math.PI * 2);
    ctx2.strokeStyle = SHAPES[0].color + '30';
    ctx2.lineWidth = 2;
    ctx2.stroke();

    // Main circle
    const grd = ctx2.createRadialGradient(cx, cy, 0, cx, cy, centerR);
    grd.addColorStop(0, '#a78bfa');
    grd.addColorStop(1, '#7c6fcd');
    ctx2.beginPath();
    ctx2.arc(cx, cy, centerR, 0, Math.PI * 2);
    ctx2.fillStyle = grd;
    ctx2.fill();
    ctx2.restore();

    // Center label
    ctx2.save();
    ctx2.fillStyle = '#fff';
    ctx2.font = `bold ${12 + progress * 8}px Syne`;
    ctx2.textAlign = 'center';
    ctx2.textBaseline = 'middle';
    ctx2.fillText('AI', cx, cy);
    ctx2.restore();

    rafId = requestAnimationFrame(draw);
  }
  rafId = requestAnimationFrame(draw);

  ScrollTrigger.create({
    trigger: '#shapes',
    start: 'top 70%',
    end: 'bottom 30%',
    scrub: 1.5,
    onUpdate: self => { progress = self.progress; }
  });
})();

/* ═══════════════════════════════════════
   PROMPT 3 — STICKY LEFT + SCROLL HEADING SWITCH
═══════════════════════════════════════ */
(function initProjects() {
  const heading  = qs('#projectHeading');
  const desc     = qs('#projectDesc');
  const numEl    = qs('#projectNum');
  const linkEl   = qs('#projectLink');
  const cards    = qsa('.proj-card');

  if (!heading || !cards.length) return;

  let currentIndex = -1;

  function updateLeft(index) {
    if (index === currentIndex) return;
    currentIndex = index;
    const card = cards[index];

    // Animate out
    gsap.to([heading, desc], { opacity: 0, y: -12, duration: .2, ease: 'power2.in',
      onComplete: () => {
        heading.textContent = card.dataset.title;
        desc.textContent    = card.dataset.desc;
        numEl.textContent   = String(index + 1).padStart(2, '0');
        linkEl.href         = card.dataset.link;

        // Animate in
        gsap.fromTo([heading, desc], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out' });
      }
    });
  }

  cards.forEach((card, i) => {
    ScrollTrigger.create({
      trigger: card,
      start: 'top 55%',
      end: 'bottom 45%',
      onEnter:     () => { card.classList.add('active');    updateLeft(i); },
      onLeave:     () => { card.classList.remove('active'); },
      onEnterBack: () => { card.classList.add('active');    updateLeft(i); },
      onLeaveBack: () => { card.classList.remove('active'); }
    });
  });

  // Initialize with first card
  updateLeft(0);
})();

/* ═══════════════════════════════════════
   PROJ CARDS — fade in on scroll
═══════════════════════════════════════ */
gsap.utils.toArray('.proj-card').forEach((card, i) => {
  gsap.from(card, {
    opacity: 0, x: 40, duration: .7,
    ease: 'power3.out',
    scrollTrigger: { trigger: card, start: 'top 88%' }
  });
});

/* ═══════════════════════════════════════
   CONTACT section fade
═══════════════════════════════════════ */
gsap.from('.contact-section h2', {
  opacity: 0, y: 50, duration: .8, ease: 'power3.out',
  scrollTrigger: { trigger: '.contact-section', start: 'top 75%' }
});
gsap.from('.contact-link', {
  opacity: 0, y: 30, stagger: .1, duration: .6, ease: 'power2.out',
  scrollTrigger: { trigger: '.contact-links', start: 'top 80%' }
});
