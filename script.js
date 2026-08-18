// ============================================================
// Centre of AI Society, KMC — shared behaviour
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Sticky header shrink ---- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- Mobile nav toggle ---- */
  const navToggle = document.querySelector('.nav-toggle');
  const mobilePanel = document.querySelector('.mobile-panel');
  if (navToggle && mobilePanel) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.classList.toggle('is-open');
      mobilePanel.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobilePanel.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navToggle.classList.remove('is-open');
        mobilePanel.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---- Scroll reveal ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---- Tabs (events / projects pages) ---- */
  const tabGroups = document.querySelectorAll('[data-tabs]');
  tabGroups.forEach(group => {
    const buttons = group.querySelectorAll('.tab-btn');
    const panelWrapId = group.getAttribute('data-tabs');
    const panels = document.querySelectorAll(`[data-tab-panel][data-tab-group="${panelWrapId}"]`);
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const target = btn.getAttribute('data-tab-target');
        panels.forEach(p => {
          p.style.display = (p.getAttribute('data-tab-panel') === target) ? '' : 'none';
        });
      });
    });
  });

  /* ---- Current nav link highlight ---- */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-panel a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('is-active');
    }
  });

  /* ---- Hero dot-grid canvas (home page only) ---- */
  const canvas = document.getElementById('heroCanvas');
  if (canvas) initHeroCanvas(canvas);

});

function initHeroCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  let width, height, dpr;
  let dots = [];
  const spacing = 34;
  const mouse = { x: -9999, y: -9999 };
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildDots();
  }

  function buildDots() {
    dots = [];
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        dots.push({
          x: i * spacing,
          y: j * spacing,
          ox: i * spacing,
          oy: j * spacing
        });
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const influence = 90;
    for (const d of dots) {
      const dx = mouse.x - d.ox;
      const dy = mouse.y - d.oy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      let r = 1.3;
      let alpha = 0.16;
      if (dist < influence) {
        const t = 1 - dist / influence;
        r = 1.3 + t * 2.4;
        alpha = 0.16 + t * 0.55;
      }
      ctx.beginPath();
      ctx.arc(d.ox, d.oy, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(15, 81, 50, ${alpha})`;
      ctx.fill();
    }
    if (!prefersReduced) requestAnimationFrame(draw);
  }

  canvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = canvas.parentElement.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.parentElement.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  window.addEventListener('resize', resize, { passive: true });
  resize();
  draw();
}
