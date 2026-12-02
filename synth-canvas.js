/**
 * Neon Cyber-Synthesis background canvas:
 * - Floating 3D wireframe luck crystals (octahedrons in magenta, turquoise, amethyst)
 * - Glowing synth particles that accelerate with intensity (0..1)
 * - Expanding shockwave rings on pulse(color)
 * - Crimson firewall flash on shieldFlash()
 */

const CRYSTAL_COLORS = ['#ff2e97', '#00f5d4', '#a855f7'];
const PARTICLE_COLORS = ['#ff2e97', '#00f5d4', '#a855f7', '#f472b6', '#5eead4'];

// Unit octahedron vertices & edges
const OCTA_VERTS = [
  [0, -1.25, 0],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 0, -1],
  [0, 1.25, 0],
];

const OCTA_EDGES = [
  [0, 1], [0, 2], [0, 3], [0, 4],
  [5, 1], [5, 2], [5, 3], [5, 4],
  [1, 2], [2, 3], [3, 4], [4, 1],
];

function createCrystal(width, height) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: 16 + Math.random() * 24,
    rotX: Math.random() * Math.PI * 2,
    rotY: Math.random() * Math.PI * 2,
    rotZ: Math.random() * Math.PI * 2,
    speedX: (Math.random() - 0.5) * 0.45,
    speedY: 0.35 + Math.random() * 0.55,
    driftX: (Math.random() - 0.5) * 14,
    driftY: -(8 + Math.random() * 14),
    bobPhase: Math.random() * Math.PI * 2,
    color: CRYSTAL_COLORS[Math.floor(Math.random() * CRYSTAL_COLORS.length)],
    alpha: 0.32 + Math.random() * 0.35,
  };
}

function createParticle(width, height, randomY = true) {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + 8,
    radius: 1.1 + Math.random() * 2.1,
    vy: -(22 + Math.random() * 48),
    vx: (Math.random() - 0.5) * 18,
    twinkle: Math.random() * Math.PI * 2,
    color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    alpha: 0.35 + Math.random() * 0.55,
  };
}

function projectPoint([vx, vy, vz], rx, ry, rz, size) {
  // Rotate around X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = vy * cosX - vz * sinX;
  const z1 = vy * sinX + vz * cosX;

  // Rotate around Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = vx * cosY + z1 * sinY;
  const z2 = -vx * sinY + z1 * cosY;

  // Rotate around Z
  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  const x3 = x2 * cosZ - y1 * sinZ;
  const y3 = x2 * sinZ + y1 * cosZ;

  const perspective = 3.6 / (3.6 - z2 * 0.6);
  return [x3 * size * perspective, y3 * size * perspective];
}

export function createSynthCanvas(canvasEl) {
  const ctx = canvasEl.getContext('2d', { alpha: true });

  let width = 0;
  let height = 0;
  let dpr = 1;

  let targetIntensity = 0;
  let intensity = 0;
  let shieldFlashAlpha = 0;
  let rafId = 0;
  let lastTime = performance.now();

  let crystals = [];
  let particles = [];
  const rings = [];

  function initEntities() {
    const crystalCount = width < 500 ? 9 : 13;
    const particleCount = width < 500 ? 44 : 70;
    crystals = Array.from({ length: crystalCount }, () => createCrystal(width, height));
    particles = Array.from({ length: particleCount }, () => createParticle(width, height, true));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth || 390;
    height = window.innerHeight || 844;
    canvasEl.width = Math.floor(width * dpr);
    canvasEl.height = Math.floor(height * dpr);
    canvasEl.style.width = `${width}px`;
    canvasEl.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (crystals.length === 0) {
      initEntities();
    }
  }

  function setIntensity(val) {
    const num = Number(val);
    targetIntensity = Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 0;
  }

  function pulse(color = '#00f5d4') {
    rings.push({
      x: width * 0.5,
      y: height * 0.56,
      radius: 18,
      maxRadius: Math.max(width, height) * 0.72,
      color,
      alpha: 0.9,
      lineWidth: 3.5,
    });
  }

  function shieldFlash() {
    shieldFlashAlpha = 1;
    rings.push({
      x: width * 0.5,
      y: height * 0.28,
      radius: 16,
      maxRadius: Math.max(width, height) * 0.55,
      color: '#ff3355',
      alpha: 0.95,
      lineWidth: 4,
    });
  }

  function drawCrystal(c, timeSec) {
    const bobY = Math.sin(timeSec * 1.4 + c.bobPhase) * 6;
    const cx = c.x;
    const cy = c.y + bobY;

    const projected = OCTA_VERTS.map((v) =>
      projectPoint(v, c.rotX, c.rotY, c.rotZ, c.size * (1 + intensity * 0.14))
    );

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = c.color;
    ctx.globalAlpha = Math.min(0.95, c.alpha + intensity * 0.35);
    ctx.lineWidth = 1.25 + intensity * 0.6;
    ctx.shadowColor = c.color;
    ctx.shadowBlur = 10 + intensity * 14;

    ctx.beginPath();
    for (let i = 0; i < OCTA_EDGES.length; i += 1) {
      const [a, b] = OCTA_EDGES[i];
      ctx.moveTo(projected[a][0], projected[a][1]);
      ctx.lineTo(projected[b][0], projected[b][1]);
    }
    ctx.stroke();

    // Inner core glint
    ctx.fillStyle = c.color;
    ctx.globalAlpha *= 0.45;
    ctx.beginPath();
    ctx.arc(0, 0, 2.2 + intensity * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const timeSec = now / 1000;

    // Smooth intensity interpolation
    intensity += (targetIntensity - intensity) * Math.min(1, dt * 10);

    ctx.clearRect(0, 0, width, height);

    // Subtle cyber-synth core aura behind center/hold button
    const auraRadius = Math.max(width, height) * (0.42 + intensity * 0.18);
    const aura = ctx.createRadialGradient(
      width * 0.5,
      height * 0.62,
      10,
      width * 0.5,
      height * 0.62,
      auraRadius
    );
    aura.addColorStop(0, `rgba(168, 85, 247, ${0.12 + intensity * 0.22})`);
    aura.addColorStop(0.45, `rgba(255, 46, 151, ${0.06 + intensity * 0.14})`);
    aura.addColorStop(1, 'rgba(11, 5, 24, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    // Update & draw synth particles
    const speedMult = 1 + intensity * 4.2;
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.x += p.vx * dt * (1 + intensity * 1.2);
      p.y += p.vy * dt * speedMult;
      p.twinkle += dt * (2.5 + intensity * 4);

      if (p.y < -12) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -12) p.x = width + 10;
      if (p.x > width + 12) p.x = -10;

      const twinkleAlpha = 0.6 + 0.4 * Math.sin(p.twinkle);
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.alpha * twinkleAlpha * (0.75 + intensity * 0.5));
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 6 + intensity * 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * (1 + intensity * 0.35), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Update & draw floating wireframe luck crystals
    const rotMult = 1 + intensity * 2.8;
    for (let i = 0; i < crystals.length; i += 1) {
      const c = crystals[i];
      c.rotX += c.speedX * dt * rotMult;
      c.rotY += c.speedY * dt * rotMult;
      c.rotZ += (c.speedX * 0.5) * dt * rotMult;
      c.x += c.driftX * dt;
      c.y += c.driftY * dt * (1 + intensity * 1.5);

      const pad = c.size * 2;
      if (c.y < -pad) {
        c.y = height + pad;
        c.x = Math.random() * width;
      }
      if (c.x < -pad) c.x = width + pad;
      if (c.x > width + pad) c.x = -pad;

      drawCrystal(c, timeSec);
    }

    // Update & draw expanding shockwave rings
    for (let i = rings.length - 1; i >= 0; i -= 1) {
      const r = rings[i];
      r.radius += (340 + intensity * 180) * dt;
      const progress = r.radius / r.maxRadius;
      const alpha = r.alpha * (1 - progress);

      if (progress >= 1 || alpha <= 0.01) {
        rings.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = Math.max(1, r.lineWidth * (1 - progress * 0.6));
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Red firewall flash overlay on shieldFlash()
    if (shieldFlashAlpha > 0.01) {
      ctx.save();
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        width * 0.15,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      grad.addColorStop(0, `rgba(255, 51, 85, ${shieldFlashAlpha * 0.08})`);
      grad.addColorStop(1, `rgba(255, 51, 85, ${shieldFlashAlpha * 0.42})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      shieldFlashAlpha = Math.max(0, shieldFlashAlpha - dt * 2.8);
    }

    rafId = requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  rafId = requestAnimationFrame(frame);

  return {
    setIntensity,
    pulse,
    shieldFlash,
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
  };
}
