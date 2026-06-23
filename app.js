const layers = [...document.querySelectorAll('.layer[data-depth]')];
const progressBar = document.getElementById('progressBar');
const cursorOrb = document.querySelector('.cursor-orb');
const nav = document.getElementById('mainNav');
const menuBtn = document.getElementById('menuBtn');
const chaosBtn = document.getElementById('chaosBtn');
const coreOutput = document.getElementById('coreOutput');

function scrollToPageTop() {
  // Reliable fix for footer Back to top and Replay buttons.
  // We do not depend on the fixed header anchor, because fixed elements do not scroll normally.
  window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });

  // Fallback for browsers / GitHub Pages cache cases where smooth scroll gets interrupted.
  setTimeout(() => {
    if ((window.scrollY || document.documentElement.scrollTop) > 4) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, 450);
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('a[href="#pageTop"], a[href="#top"], .back-to-top');
  if (!trigger) return;

  event.preventDefault();
  nav?.classList.remove('open');
  scrollToPageTop();
});

let latestScroll = 0;
let ticking = false;
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

function updateScrollEffects() {
  latestScroll = window.scrollY || document.documentElement.scrollTop;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (latestScroll / maxScroll) * 100 : 0;
  progressBar.style.width = `${progress}%`;

  layers.forEach((layer) => {
    const depth = parseFloat(layer.dataset.depth || 0);
    const rect = layer.parentElement.getBoundingClientRect();
    const sectionMid = rect.top + rect.height / 2 - window.innerHeight / 2;
    const y = -sectionMid * depth;
    const x = (mouseX - window.innerWidth / 2) * depth * 0.025;
    layer.style.setProperty('--px', `${x}px`);
    layer.style.setProperty('--py', `${y}px`);
  });

  ticking = false;
}

function requestTick() {
  if (!ticking) {
    window.requestAnimationFrame(updateScrollEffects);
    ticking = true;
  }
}

window.addEventListener('scroll', requestTick, { passive: true });
window.addEventListener('resize', requestTick);

window.addEventListener('mousemove', (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
  if (cursorOrb) {
    cursorOrb.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  }
  requestTick();
});

menuBtn?.addEventListener('click', () => nav.classList.toggle('open'));
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => nav.classList.remove('open')));

chaosBtn?.addEventListener('click', () => {
  document.body.classList.toggle('chaos');
  chaosBtn.textContent = document.body.classList.contains('chaos') ? 'Stabilize universe' : 'Activate chaos mode';
  burstParticles(80);
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.18 });

document.querySelectorAll('.reveal').forEach((item) => revealObserver.observe(item));

const tiltCards = document.querySelectorAll('.tilt-card');
tiltCards.forEach((card) => {
  card.addEventListener('mousemove', (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateX = ((y / rect.height) - 0.5) * -12;
    const rotateY = ((x / rect.width) - 0.5) * 12;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

document.querySelectorAll('.core').forEach((core) => {
  core.addEventListener('click', () => {
    const label = core.dataset.core;
    coreOutput.textContent = `${label} core charged — the arena is now reactive.`;
    burstParticles(34);
  });
});

const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let dpr = Math.min(window.devicePixelRatio || 1, 2);
let particles = [];
let bursts = [];

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  createParticles();
}

function createParticles() {
  const count = Math.floor(Math.min(160, Math.max(72, width / 9)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random() * 1 + 0.2,
    r: Math.random() * 1.7 + 0.4,
    vx: (Math.random() - 0.5) * 0.15,
    vy: Math.random() * 0.35 + 0.05,
    hue: Math.random() > 0.55 ? 188 : Math.random() > 0.5 ? 318 : 45
  }));
}

function burstParticles(amount = 50) {
  for (let i = 0; i < amount; i++) {
    bursts.push({
      x: mouseX,
      y: mouseY,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      life: 1,
      hue: [188, 318, 45, 145][Math.floor(Math.random() * 4)],
      r: Math.random() * 3 + 1
    });
  }
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  const scrollFactor = (window.scrollY || 0) * 0.0008;

  particles.forEach((p) => {
    p.x += p.vx + (mouseX - width / 2) * 0.00015 * p.z;
    p.y += p.vy + scrollFactor * p.z;
    if (p.y > height + 10) p.y = -10;
    if (p.x > width + 10) p.x = -10;
    if (p.x < -10) p.x = width + 10;

    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, ${0.35 + p.z * 0.32})`;
    ctx.shadowColor = `hsla(${p.hue}, 100%, 70%, .8)`;
    ctx.shadowBlur = 14;
    ctx.arc(p.x, p.y, p.r * p.z, 0, Math.PI * 2);
    ctx.fill();
  });

  bursts = bursts.filter((b) => b.life > 0.01);
  bursts.forEach((b) => {
    b.x += b.vx;
    b.y += b.vy;
    b.vx *= 0.975;
    b.vy *= 0.975;
    b.life *= 0.94;
    ctx.beginPath();
    ctx.fillStyle = `hsla(${b.hue}, 100%, 70%, ${b.life})`;
    ctx.shadowColor = `hsla(${b.hue}, 100%, 70%, ${b.life})`;
    ctx.shadowBlur = 24;
    ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.shadowBlur = 0;
  window.requestAnimationFrame(draw);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
draw();
requestTick();

setTimeout(() => burstParticles(42), 650);
