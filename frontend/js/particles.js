/**
 * Lightweight canvas particle network.
 *
 * - requestAnimationFrame loop, paused when the tab is hidden.
 * - Adapts node count to viewport size.
 * - DPR-aware for sharp rendering on retina.
 * - Subtle mouse-attract on desktop; falls back to plain drift on touch.
 * - Respects prefers-reduced-motion: a static, low-cost frame is drawn once.
 */
export function initParticles(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const COLORS = {
    node: 'rgba(0, 255, 157, 0.85)',
    nodeSoft: 'rgba(0, 255, 157, 0.35)',
    edge: 'rgba(0, 255, 157, 0.10)',
  };

  let nodes = [];
  let mouse = { x: -1000, y: -1000, active: false };
  let raf = 0;
  let running = true;
  let w = 0, h = 0;

  const COUNT = isMobile ? 40 : 90;
  const LINK_DIST = isMobile ? 110 : 140;
  const SPEED = isMobile ? 0.25 : 0.4;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnNodes() {
    nodes = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * SPEED,
      vy: (Math.random() - 0.5) * SPEED,
      r: Math.random() * 1.4 + 0.8,
    }));
  }

  function step() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);

    // Move + draw nodes.
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;

      // Subtle mouse attraction (desktop only).
      if (mouse.active && !isMobile) {
        const dx = mouse.x - n.x;
        const dy = mouse.y - n.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 16000) {
          n.vx += (dx / Math.sqrt(d2 + 1)) * 0.0008;
          n.vy += (dy / Math.sqrt(d2 + 1)) * 0.0008;
          // Cap velocity
          const v = Math.hypot(n.vx, n.vy);
          if (v > SPEED * 2.5) { n.vx = (n.vx / v) * SPEED * 2.5; n.vy = (n.vy / v) * SPEED * 2.5; }
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.node;
      ctx.fill();
    }

    // Edges.
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < LINK_DIST * LINK_DIST) {
          const alpha = 1 - Math.sqrt(d2) / LINK_DIST;
          ctx.strokeStyle = `rgba(0, 255, 157, ${alpha * 0.18})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    raf = requestAnimationFrame(step);
  }

  function drawStatic() {
    ctx.clearRect(0, 0, w, h);
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.nodeSoft;
      ctx.fill();
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        if (dx * dx + dy * dy < LINK_DIST * LINK_DIST) {
          ctx.strokeStyle = COLORS.edge;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
  }

  function onResize() {
    resize();
    // Re-spawn to keep nodes spread nicely.
    spawnNodes();
    if (reduceMotion) drawStatic();
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  }
  function onMouseLeave() { mouse.active = false; mouse.x = -1000; mouse.y = -1000; }
  function onVisibility() {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!reduceMotion) {
      running = true;
      step();
    }
  }

  // Init
  resize();
  spawnNodes();
  if (reduceMotion) {
    drawStatic();
  } else {
    step();
  }

  window.addEventListener('resize', onResize, { passive: true });
  if (!isMobile) {
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseleave', onMouseLeave);
  }
  document.addEventListener('visibilitychange', onVisibility);
}
