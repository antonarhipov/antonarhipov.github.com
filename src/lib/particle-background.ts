type Particle = { x: number; y: number; radius: number; phase: number; opacity: number };
type Connection = EventTarget & { saveData?: boolean };

// One transparent 2D bitmap, at most 750k pixels (3 MB of RGBA pixel data).
// Timers request a frame only when due, rather than running a 60 Hz idle loop.
const MAX_PIXELS = 750_000;
const MAX_PARTICLES = 64;
const MOTION_PREFERENCE = 'background-motion';
const TAU = Math.PI * 2;
const palettes: Record<string, [string, string]> = {
  home: ['82, 125, 183', '139, 179, 226'],
  blog: ['135, 105, 171', '184, 153, 220'],
  talks: ['181, 117, 65', '221, 168, 111'],
  projects: ['140, 92, 194', '185, 143, 230'],
  music: ['57, 145, 153', '117, 204, 205'],
  art: ['174, 98, 148', '221, 145, 193'],
};

export function startParticleBackground(canvas: HTMLCanvasElement): () => void {
  let context: CanvasRenderingContext2D | null = null;

  const lifetime = new AbortController();
  const { signal } = lifetime;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Match the site's md breakpoint: mobile layouts never initialize the canvas.
  const mobileLayout = window.matchMedia('(width < 48rem)');
  const device = navigator as Navigator & { deviceMemory?: number; connection?: Connection };
  const connection = device.connection;
  const limitedDevice = (device.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2;
  const scene = canvas.dataset.scene ?? 'home';
  let particles: Particle[] = [];
  let width = 0;
  let height = 0;
  let timer = 0;
  let frame = 0;
  let resizeTimer = 0;
  let scrollTimer = 0;
  let elapsed = 0;
  let lastFrame = 0;
  let destroyed = false;
  let color = '';
  let enabled = true;

  try { enabled = localStorage.getItem(MOTION_PREFERENCE) !== 'off'; } catch { /* Storage is optional. */ }

  const allowed = () => enabled && !mobileLayout.matches && !reducedMotion.matches && !connection?.saveData;
  const running = () => !destroyed && allowed() && !document.hidden && document.hasFocus() && !resizeTimer && !scrollTimer;

  function stop() {
    window.clearTimeout(timer);
    window.cancelAnimationFrame(frame);
    timer = frame = 0;
    lastFrame = 0;
  }

  function updateColor() {
    color = `rgb(${(palettes[scene] ?? palettes.home)[document.documentElement.classList.contains('dark') ? 1 : 0]})`;
  }

  function draw() {
    context!.clearRect(0, 0, width, height);
    context!.fillStyle = color;
    for (const particle of particles) {
      let x = (particle.x + elapsed * .0035) % 1;
      let y = particle.y;
      if (scene === 'art') {
        const angle = particle.phase + elapsed * .014;
        x = .5 + Math.cos(angle) * (.2 + particle.x * .34);
        y = .45 + Math.sin(angle) * (.18 + particle.y * .38);
      } else if (scene === 'projects') {
        x += Math.sin(elapsed * .045 + particle.phase) * .008;
        y += Math.cos(elapsed * .036 + particle.phase) * .016;
      } else if (scene === 'music') {
        y = .5 + Math.sin(x * 9 + elapsed * .045) * .12 + (particle.y - .5) * .65;
      } else if (scene === 'talks') {
        y += Math.sin(x * 7 + elapsed * .045 + particle.phase) * .025;
      } else {
        y += Math.sin(x * 5 + elapsed * .035 + particle.phase) * .035;
      }

      // Keep dots discernible at desktop resolution, including narrow page gutters.
      // Fade over CSS pixels, rather than fading out an entire viewport margin.
      const edge = Math.min(1, Math.max(Math.abs(x - .5), Math.abs(y - .5)) * 2);
      const fade = Math.max(0, Math.min(1, x * width / 24, (1 - x) * width / 24, y * height / 24, (1 - y) * height / 24));
      if (!fade) continue;
      context!.globalAlpha = (.1 + edge ** 2 * .9) * fade * particle.opacity * (scene === 'blog' ? .4 : .62);
      context!.beginPath();
      context!.arc(x * width, y * height, particle.radius, 0, TAU);
      context!.fill();
    }
    context!.globalAlpha = 1;
  }

  function schedule() {
    if (!running()) return;
    timer = window.setTimeout(() => {
      timer = 0;
      if (!running()) return;
      frame = window.requestAnimationFrame(tick);
    }, 1000 / (limitedDevice ? 12 : 16));
  }

  function tick(now: number) {
    frame = 0;
    if (!running()) return;
    if (lastFrame) elapsed += Math.min((now - lastFrame) / 1000, .12);
    lastFrame = now;
    draw();
    schedule();
  }

  function resume() {
    stop();
    if (running() && canvas.width) schedule();
  }

  function configure() {
    stop();
    const controls = document.querySelectorAll<HTMLButtonElement>('[data-background-motion-toggle]');
    controls.forEach(button => {
      button.hidden = mobileLayout.matches || reducedMotion.matches || !!connection?.saveData;
      button.setAttribute('aria-pressed', String(enabled));
      button.textContent = `Background motion: ${enabled ? 'on' : 'off'}`;
    });
    canvas.hidden = !allowed();
    if (!allowed()) {
      canvas.width = canvas.height = 0;
      particles = [];
      return;
    }

    context ??= canvas.getContext('2d', { alpha: true });
    if (!context) {
      canvas.hidden = true;
      controls.forEach(button => { button.hidden = true; });
      return;
    }

    width = Math.max(1, document.documentElement.clientWidth);
    height = Math.max(1, window.innerHeight);
    const scale = Math.min(window.devicePixelRatio || 1, 1, Math.sqrt(MAX_PIXELS / (width * height)));
    canvas.width = Math.max(1, Math.floor(width * scale));
    canvas.height = Math.max(1, Math.floor(height * scale));
    context!.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    const limit = scene === 'blog' ? 20 : limitedDevice ? 28 : MAX_PARTICLES;
    const count = Math.min(limit, Math.max(14, Math.round(width * height / 18_000)));
    let seed = 41 + [...scene].reduce((sum, character) => sum + character.charCodeAt(0), 0);
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    particles = Array.from({ length: count }, () => ({
      x: random(), y: random(), radius: 1.2 + random() * 1.4,
      phase: random() * TAU, opacity: .55 + random() * .45,
    }));
    updateColor();
    draw();
    resume();
  }

  window.addEventListener('resize', () => {
    stop();
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { resizeTimer = 0; configure(); }, 150);
  }, { passive: true, signal });
  window.addEventListener('scroll', () => {
    if (!allowed()) return;
    stop();
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => { scrollTimer = 0; resume(); }, 200);
  }, { passive: true, signal });
  window.addEventListener('blur', stop, { signal });
  window.addEventListener('focus', resume, { signal });
  document.addEventListener('visibilitychange', resume, { signal });
  reducedMotion.addEventListener('change', configure, { signal });
  mobileLayout.addEventListener('change', configure, { signal });
  connection?.addEventListener('change', configure, { signal });
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !event.target.closest('[data-background-motion-toggle]')) return;
    enabled = !enabled;
    try { localStorage.setItem(MOTION_PREFERENCE, enabled ? 'on' : 'off'); } catch { /* Storage is optional. */ }
    configure();
  }, { signal });
  const themeObserver = new MutationObserver(() => {
    updateColor();
    if (canvas.width) draw();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  configure();

  return () => {
    destroyed = true;
    stop();
    window.clearTimeout(resizeTimer);
    window.clearTimeout(scrollTimer);
    lifetime.abort();
    themeObserver.disconnect();
    particles = [];
    canvas.width = canvas.height = 0;
  };
}
