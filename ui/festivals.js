(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PREF_KEY = 'anis-festive-enabled';

  // --- 1. Global, Indian, Bengali & Islamic Festival Calendar (IST, 2026–2030) ---
  const LUNAR_RANGES = {
    'saraswati-puja': [['2026-01-23','2026-01-23'],['2027-02-11','2027-02-11'],['2028-01-31','2028-01-31'],['2029-02-18','2029-02-18'],['2030-02-07','2030-02-07']],
    'holi':           [['2026-03-03','2026-03-04'],['2027-03-22','2027-03-23'],['2028-03-11','2028-03-12'],['2029-02-28','2029-03-01'],['2030-03-19','2030-03-20']],
    'eid-fitr':       [['2026-03-20','2026-03-22'],['2027-03-09','2027-03-11'],['2028-02-26','2028-02-28'],['2029-02-14','2029-02-16'],['2030-02-04','2030-02-06']],
    'eid-adha':       [['2026-05-26','2026-05-28'],['2027-05-16','2027-05-18'],['2028-05-04','2028-05-06'],['2029-04-23','2029-04-25'],['2030-04-13','2030-04-15']],
    'durgapuja':      [['2026-10-17','2026-10-21'],['2027-10-06','2027-10-10'],['2028-09-24','2028-09-28'],['2029-10-13','2029-10-17'],['2030-10-02','2030-10-06']],
    'diwali':         [['2026-11-08','2026-11-10'],['2027-10-28','2027-10-30'],['2028-10-16','2028-10-18'],['2029-11-04','2029-11-06'],['2030-10-25','2030-10-27']],
    'ramadan':        [['2026-02-18','2026-02-21'],['2026-03-15','2026-03-19'],['2027-02-08','2027-02-10'],['2027-03-05','2027-03-08'],['2028-01-28','2028-01-30']]
  };

  function getTodayIST() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const m = {};
    parts.forEach(p => { m[p.type] = p.value; });
    return { iso: `${m.year}-${m.month}-${m.day}`, mmdd: `${m.month}-${m.day}` };
  }

  // --- 2. Crisp Vector SVG Sprites ---
  const svgToImg = (svg) => new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  });

  const SPRITE_SVGS = {
    snowDark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g stroke="#eef5ff" stroke-width="2.1" stroke-linecap="round" fill="none"><line x1="16" y1="3" x2="16" y2="29"/><line x1="4.7" y1="9.5" x2="27.3" y2="22.5"/><line x1="27.3" y1="9.5" x2="4.7" y2="22.5"/><path d="M13 6l3 3 3-3M13 26l3-3 3 3M6.5 13.5l3.5-1.2-1-3.6M25.5 18.5l-3.5 1.2 1 3.6M25.5 13.5l-3.5-1.2 1-3.6M6.5 18.5l3.5 1.2-1 3.6"/></g><circle cx="16" cy="16" r="2.2" fill="#ffffff"/></svg>',
    snowLight: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g stroke="#7da2d4" stroke-width="2.1" stroke-linecap="round" fill="none"><line x1="16" y1="3" x2="16" y2="29"/><line x1="4.7" y1="9.5" x2="27.3" y2="22.5"/><line x1="27.3" y1="9.5" x2="4.7" y2="22.5"/><path d="M13 6l3 3 3-3M13 26l3-3 3 3M6.5 13.5l3.5-1.2-1-3.6M25.5 18.5l-3.5 1.2 1 3.6M25.5 13.5l-3.5-1.2 1-3.6M6.5 18.5l3.5 1.2-1 3.6"/></g><circle cx="16" cy="16" r="2.2" fill="#9dbce6"/></svg>',
    snowDotDark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><radialGradient id="g"><stop offset="0%" stop-color="#fff" stop-opacity="1"/><stop offset="60%" stop-color="#e3f0ff" stop-opacity=".75"/><stop offset="100%" stop-color="#e3f0ff" stop-opacity="0"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#g)"/></svg>',
    snowDotLight: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><radialGradient id="g"><stop offset="0%" stop-color="#7fa4d8" stop-opacity=".9"/><stop offset="60%" stop-color="#9cbce6" stop-opacity=".55"/><stop offset="100%" stop-color="#9cbce6" stop-opacity="0"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#g)"/></svg>',
    pumpkin: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#4a8c3f" d="M14.6 3h2.8c.3 2 .9 3.6 1.8 4.8l-2.4 1c-.9-1-1.6-2.6-2.2-5.8z"/><ellipse cx="16" cy="18.5" rx="11.5" ry="9.2" fill="#f57c00"/><ellipse cx="16" cy="18.5" rx="6.6" ry="9.2" fill="#ff9800"/><polygon points="10.8,14.8 14,17.2 9.6,17.8" fill="#2b1600"/><polygon points="21.2,14.8 18,17.2 22.4,17.8" fill="#2b1600"/><path d="M10.2 21.6c2 2.4 9.6 2.4 11.6 0-1 1-2.8 1.5-5.8 1.5s-4.8-.5-5.8-1.5z" fill="#2b1600"/></svg>',
    bat: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#3a2a47"><path d="M16 13.5c1.1 0 2-.8 2.4-1.8l1-2 .6 2.2c.6.2 1.2.5 1.7 1 2-2.6 4.9-4.6 8.3-4.6-1.9 1.7-2.7 3.7-2.5 5.9-1.7-.4-3 .2-3.9 1.5-1-.7-2.3-.6-3.3.3L16 19.8 11.7 16c-1-.9-2.3-1-3.3-.3-.9-1.3-2.2-1.9-3.9-1.5.2-2.2-.6-4.2-2.5-5.9 3.4 0 6.3 2 8.3 4.6.5-.5 1.1-.8 1.7-1l.6-2.2 1 2c.4 1 1.3 1.8 2.4 1.8z"/></svg>',
    crescent: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#ffd54f"><path d="M19.2 4a12 12 0 1 0 8.8 20.4A9.6 9.6 0 0 1 19.2 4z"/></svg>',
    lantern: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="14.7" y="3" width="2.6" height="4" rx="1.2" fill="#ffd54f"/><path d="M12 7h8l2.8 5v8L20 25h-8l-2.8-5v-8L12 7z" fill="#26a69a" stroke="#ffd54f" stroke-width="1.8"/><circle cx="16" cy="16" r="3" fill="#fff59d"/></svg>',
    shiuli: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="9.2" r="4.6" fill="#ffffff"/><circle cx="22.5" cy="14" r="4.6" fill="#ffffff"/><circle cx="20" cy="21.6" r="4.6" fill="#ffffff"/><circle cx="12" cy="21.6" r="4.6" fill="#ffffff"/><circle cx="9.5" cy="14" r="4.6" fill="#ffffff"/><circle cx="16" cy="16" r="3.4" fill="#ff7043"/></svg>',
    diya: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 4c2.6 4 4.2 6.4 4.2 9a4.2 4.2 0 1 1-8.4 0c0-2.6 1.6-5 4.2-9z" fill="#ffca28"/><path d="M5.5 17.5h21c0 5.8-4.7 9.5-10.5 9.5S5.5 23.3 5.5 17.5z" fill="#c6692b"/><ellipse cx="16" cy="17.5" rx="10.5" ry="2.2" fill="#ffb74d"/></svg>',
    heart: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#f48fb1"><path d="M16 28s-10-6.3-12.8-12C1.2 11.7 3.7 6.7 9 6.7c2.8 0 5 1.5 7 3.9 2-2.4 4.2-3.9 7-3.9 5.3 0 7.8 5 5.8 9.3-2.8 5.7-12.8 12-12.8 12z"/></svg>',
    star: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#ffd54f"><path d="M16 3l3.6 8.4L28.5 13l-6.8 6 2 9-7.7-4.6L8.3 28l2-9-6.8-6 8.9-1.6z"/></svg>'
  };

  // --- 3. Calm, Eye-Soothing Festival Profiles ---
  const FESTIVALS = {
    christmas: {
      label: 'Christmas Snow', count: 40, dir: 1, speed: [12, 28], sway: [10, 24],
      size: [9, 21], spin: [-0.28, 0.28], opacity: [0.32, 0.82],
      sprites: (dark) => dark ? ['snowDark', 'snowDotDark', 'snowDotDark'] : ['snowLight', 'snowDotLight', 'snowDotLight']
    },
    newyear: {
      label: 'New Year Sparkles', count: 32, dir: 1, speed: [14, 30], sway: [12, 26],
      size: [6, 13], spin: [-0.4, 0.4], opacity: [0.42, 0.86],
      colors: ['#ffd54f', '#f48fb1', '#90caf9', '#a5d6a7', '#ce93d8'], shapes: ['circle', 'star']
    },
    valentines: {
      label: "Valentine's Hearts", count: 24, dir: -1, speed: [10, 22], sway: [10, 22],
      size: [11, 20], spin: [-0.2, 0.2], opacity: [0.35, 0.78], sprites: () => ['heart']
    },
    halloween: {
      label: 'Halloween Night', count: 20, dir: 0, speed: [10, 22], sway: [14, 28],
      size: [16, 28], spin: [-0.22, 0.22], opacity: [0.45, 0.85], sprites: () => ['pumpkin', 'bat', 'bat']
    },
    republicday: {
      label: 'Republic Day', count: 28, dir: 1, speed: [12, 24], sway: [12, 24],
      size: [7, 13], spin: [-0.3, 0.3], opacity: [0.40, 0.82],
      colors: ['#ff9933', '#ffffff', '#138808'], shapes: ['pill', 'circle']
    },
    independenceday: {
      label: 'Independence Day', count: 28, dir: 1, speed: [12, 24], sway: [12, 24],
      size: [7, 13], spin: [-0.3, 0.3], opacity: [0.40, 0.82],
      colors: ['#ff9933', '#ffffff', '#138808'], shapes: ['pill', 'circle']
    },
    pohelaboishakh: {
      label: 'Pohela Boishakh', count: 26, dir: 1, speed: [11, 22], sway: [12, 24],
      size: [12, 22], spin: [-0.3, 0.3], opacity: [0.42, 0.84], sprites: () => ['shiuli']
    },
    ramadan: {
      label: 'Ramadan Kareem', count: 24, dir: 0, speed: [7, 16], sway: [10, 20],
      size: [12, 22], spin: [-0.15, 0.15], opacity: [0.38, 0.80], sprites: () => ['crescent', 'star', 'lantern']
    },
    'eid-fitr': {
      label: 'Eid-ul-Fitr', count: 26, dir: -1, speed: [9, 19], sway: [10, 22],
      size: [13, 24], spin: [-0.18, 0.18], opacity: [0.42, 0.84], sprites: () => ['crescent', 'lantern', 'star']
    },
    'eid-adha': {
      label: 'Eid-ul-Adha', count: 24, dir: 0, speed: [8, 17], sway: [10, 20],
      size: [12, 22], spin: [-0.16, 0.16], opacity: [0.40, 0.82], sprites: () => ['crescent', 'star']
    },
    'saraswati-puja': {
      label: 'Saraswati Puja', count: 26, dir: 1, speed: [11, 23], sway: [12, 24],
      size: [7, 14], spin: [-0.3, 0.3], opacity: [0.42, 0.84],
      colors: ['#ffca28', '#ff9800', '#ffe082'], shapes: ['pill', 'star']
    },
    holi: {
      label: 'Holi Colors', count: 30, dir: 0, speed: [9, 20], sway: [14, 26],
      size: [10, 22], spin: [-0.15, 0.15], opacity: [0.28, 0.62],
      colors: ['#f48fb1', '#81d4fa', '#fff176', '#a5d6a7', '#ce93d8', '#ffab91'], shapes: ['circle']
    },
    durgapuja: {
      label: 'Durga Puja', count: 26, dir: 1, speed: [11, 22], sway: [14, 26],
      size: [13, 22], spin: [-0.28, 0.28], opacity: [0.42, 0.84], sprites: () => ['shiuli']
    },
    diwali: {
      label: 'Diwali Lights', count: 24, dir: -1, speed: [8, 18], sway: [10, 20],
      size: [13, 24], spin: [-0.12, 0.12], opacity: [0.42, 0.86], sprites: () => ['diya', 'star']
    }
  };

  function detectFestival() {
    const param = new URLSearchParams(location.search).get('festival');
    if (param === 'off') return null;
    if (param && FESTIVALS[param]) return param;

    const { iso, mmdd } = getTodayIST();
    if (mmdd >= '12-23' && mmdd <= '12-26') return 'christmas';
    if (mmdd >= '12-31' || mmdd <= '01-02') return 'newyear';
    if (mmdd === '01-26') return 'republicday';
    if (mmdd === '02-14') return 'valentines';
    if (mmdd >= '04-14' && mmdd <= '04-15') return 'pohelaboishakh';
    if (mmdd === '08-15') return 'independenceday';
    if (mmdd >= '10-28' && mmdd <= '10-31') return 'halloween';

    for (const [id, ranges] of Object.entries(LUNAR_RANGES)) {
      if (ranges.some(([a, b]) => iso >= a && iso <= b)) return id;
    }
    try {
      const hp = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      const hm = +hp.find(p => p.type === 'month').value, hd = +hp.find(p => p.type === 'day').value;
      if (hm === 10 && hd >= 1 && hd <= 3) return 'eid-fitr';
      if (hm === 12 && hd >= 10 && hd <= 12) return 'eid-adha';
      if (hm === 9 && (hd <= 3 || hd >= 26)) return 'ramadan';
    } catch {}
    return null;
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const isEnabled = () => { try { return localStorage.getItem(PREF_KEY) !== '0'; } catch { return true; } };
  const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

  const activeFestId = detectFestival();
  const spriteCache = {};

  async function ensureSprites(names) {
    const unique = [...new Set(names)];
    await Promise.all(unique.map(async (name) => {
      if (!spriteCache[name] && SPRITE_SVGS[name]) {
        spriteCache[name] = await svgToImg(SPRITE_SVGS[name]);
      }
    }));
  }

  // --- 4. Ultra-Smooth 60/120fps Spring-Physics Canvas Engine ---
  let canvas = null, ctx = null, W = 0, H = 0, DPR = 1;
  let particles = [], rafId = 0, lastNow = 0, elapsed = 0, running = false;
  let ptr = { x: -9999, y: -9999, vx: 0, vy: 0, active: false, lastT: 0 };

  function resizeCanvas() {
    if (!canvas) return;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function makeParticle(cfg, spawnPos = null) {
    const depth = rand(0.45, 1.0);
    const sz = rand(cfg.size[0], cfg.size[1]) * (0.65 + depth * 0.45);
    const spd = rand(cfg.speed[0], cfg.speed[1]) * (0.55 + depth * 0.55);
    const sNames = cfg.sprites ? cfg.sprites(isDark()) : null;
    const isBurst = !!spawnPos;

    return {
      x: isBurst ? spawnPos.x : rand(0, W),
      y: isBurst ? spawnPos.y : rand(0, H),
      vx: cfg.dir === 0 ? rand(-spd, spd) * 0.7 : rand(-4, 4),
      vy: cfg.dir === 0 ? rand(-spd, spd) * 0.7 : cfg.dir * spd,
      swayAmp: rand(cfg.sway[0], cfg.sway[1]),
      swayFreq: rand(0.35, 0.85),
      phase: rand(0, Math.PI * 2),
      size: sz,
      op: rand(cfg.opacity[0], cfg.opacity[1]) * (0.65 + depth * 0.35),
      rot: rand(0, Math.PI * 2),
      baseSpin: rand(cfg.spin[0], cfg.spin[1]),
      ox: 0, oy: 0, vox: isBurst ? rand(-160, 160) : 0, voy: isBurst ? rand(-160, 160) : 0,
      sc: isBurst ? 0.12 : 1, vsc: isBurst ? 6.2 : 0,
      vrot: isBurst ? rand(-5, 5) : 0,
      life: isBurst ? rand(4.5, 7.5) : -1,
      sprite: sNames ? pick(sNames) : null,
      color: cfg.colors ? pick(cfg.colors) : '#ffffff',
      shape: cfg.shapes ? pick(cfg.shapes) : 'circle'
    };
  }

  function drawParticle(p) {
    const px = p.x + p.ox;
    const py = p.y + p.oy;
    const r = p.size * Math.max(0.05, p.sc);
    if (px < -r * 2 || px > W + r * 2 || py < -r * 2 || py > H + r * 2) return;

    let alpha = p.op;
    if (p.life >= 0 && p.life < 1.2) alpha *= Math.max(0, p.life / 1.2);
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, py);
    ctx.rotate(p.rot);

    const img = p.sprite ? spriteCache[p.sprite] : null;
    if (img) {
      ctx.drawImage(img, -r * 0.5, -r * 0.5, r, r);
    } else if (p.shape === 'pill') {
      ctx.fillStyle = p.color;
      const pw = r * 0.9, ph = r * 0.42;
      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.5);
      ctx.fill();
    } else if (p.shape === 'star') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 0.52 : r * 0.24;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function step(now) {
    if (!running) { rafId = 0; return; }
    const dtFrame = Math.min(0.036, Math.max(0.002, (now - lastNow) / 1000));
    lastNow = now;
    elapsed += dtFrame;

    ptr.vx *= Math.exp(-dtFrame * 7);
    ptr.vy *= Math.exp(-dtFrame * 7);

    ctx.clearRect(0, 0, W, H);
    const pad = 34;
    const interactR = W < 760 ? 128 : 155;
    const interactR2 = interactR * interactR;

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      p.x += (p.vx + Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp) * dtFrame;
      p.y += p.vy * dtFrame;

      if (p.life >= 0) {
        p.life -= dtFrame;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
      } else {
        if (p.y > H + pad) { p.y = -pad; p.x = rand(0, W); }
        else if (p.y < -pad) { p.y = H + pad; p.x = rand(0, W); }
        if (p.x > W + pad) p.x = -pad;
        else if (p.x < -pad) p.x = W + pad;
      }

      if (ptr.active) {
        const dx = (p.x + p.ox) - ptr.x;
        const dy = (p.y + p.oy) - ptr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < interactR2 && d2 > 0.01) {
          const dist = Math.sqrt(d2);
          const f = 1 - dist / interactR;
          const force = f * f;
          const nx = dx / dist, ny = dy / dist;
          p.vox += (nx * 420 * force + ptr.vx * 0.42 * force) * dtFrame;
          p.voy += (ny * 420 * force + ptr.vy * 0.42 * force) * dtFrame;
          p.vsc += 6.5 * force * dtFrame;
          p.vrot += ((ptr.vx * 0.006 - ptr.vy * 0.004) + (nx > 0 ? 2.2 : -2.2)) * force * dtFrame;
        }
      }

      // Sub-stepped damped spring physics for displacement, scale & spin
      let rem = dtFrame;
      while (rem > 0) {
        const dt = Math.min(0.004, rem);
        rem -= dt;
        p.vox += (-p.ox * 28 - p.vox * 5.2) * dt;
        p.voy += (-p.oy * 28 - p.voy * 5.2) * dt;
        p.ox += p.vox * dt;
        p.oy += p.voy * dt;

        p.vsc += ((1 - p.sc) * 145 - p.vsc * 10.5) * dt;
        p.sc += p.vsc * dt;

        p.vrot *= Math.exp(-3.4 * dt);
        p.rot += (p.baseSpin + p.vrot) * dt;
      }

      drawParticle(p);
    }

    rafId = requestAnimationFrame(step);
  }

  function triggerTapRipple(x, y) {
    if (!running || !activeFestId) return;
    const cfg = FESTIVALS[activeFestId];
    const shockR = W < 760 ? 175 : 210;
    const shockR2 = shockR * shockR;

    for (const p of particles) {
      const dx = (p.x + p.ox) - x;
      const dy = (p.y + p.oy) - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < shockR2 && d2 > 0.01) {
        const dist = Math.sqrt(d2);
        const f = 1 - dist / shockR;
        const nx = dx / dist, ny = dy / dist;
        p.vox += nx * 240 * f;
        p.voy += ny * 240 * f;
        p.vsc += 4.2 * f;
        p.vrot += (nx >= 0 ? 4.5 : -4.5) * f;
      }
    }

    const maxCap = W < 760 ? 44 : 64;
    for (let k = 0; k < 3 && particles.length < maxCap; k++) {
      particles.push(makeParticle(cfg, { x: x + rand(-14, 14), y: y + rand(-14, 14) }));
    }
  }

  function bindPointerEvents() {
    const onMove = (x, y) => {
      const now = performance.now();
      const dt = Math.max(8, now - ptr.lastT) / 1000;
      if (ptr.active) {
        ptr.vx = ptr.vx * 0.45 + Math.max(-700, Math.min(700, (x - ptr.x) / dt)) * 0.55;
        ptr.vy = ptr.vy * 0.45 + Math.max(-700, Math.min(700, (y - ptr.y) / dt)) * 0.55;
      }
      ptr.x = x; ptr.y = y; ptr.active = true; ptr.lastT = now;
    };

    window.addEventListener('pointerdown', (e) => {
      onMove(e.clientX, e.clientY);
      triggerTapRipple(e.clientX, e.clientY);
    }, { passive: true });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || e.buttons > 0 || ptr.active) onMove(e.clientX, e.clientY);
    }, { passive: true });
    window.addEventListener('pointerup', () => { ptr.active = false; }, { passive: true });
    window.addEventListener('pointercancel', () => { ptr.active = false; }, { passive: true });
    window.addEventListener('pointerleave', () => { ptr.active = false; }, { passive: true });
  }

  function ensureCanvas() {
    if (canvas) return canvas;
    canvas = document.createElement('canvas');
    canvas.id = 'festive-layer';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;';
    document.body.prepend(canvas);
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    bindPointerEvents();
    return canvas;
  }

  async function startFestival() {
    if (RM || !activeFestId || !isEnabled()) return;
    const cfg = FESTIVALS[activeFestId];
    if (cfg.sprites) await ensureSprites(cfg.sprites(isDark()));
    ensureCanvas();
    canvas.style.display = 'block';
    const baseCount = W < 760 ? Math.round(cfg.count * 0.72) : cfg.count;
    particles = [];
    for (let i = 0; i < baseCount; i++) particles.push(makeParticle(cfg));
    running = true;
    lastNow = performance.now();
    if (!rafId) rafId = requestAnimationFrame(step);
  }

  function stopFestival() {
    running = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
    particles = [];
    if (ctx && canvas) {
      ctx.clearRect(0, 0, W, H);
      canvas.style.display = 'none';
    }
  }

  function syncPause() {
    if (!activeFestId || !isEnabled() || RM) return;
    const sheetOpen = !!document.querySelector('#gs-sh.on');
    const shouldPause = document.hidden || sheetOpen;
    if (shouldPause && running) {
      running = false;
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!shouldPause && !running && canvas && particles.length) {
      running = true;
      lastNow = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  document.addEventListener('visibilitychange', syncPause);
  const sheetEl = document.getElementById('gs-sh');
  if (sheetEl && typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncPause).observe(sheetEl, { attributes: true, attributeFilter: ['class'] });
  }

  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(async () => {
      if (!activeFestId || !particles.length) return;
      const cfg = FESTIVALS[activeFestId];
      if (!cfg.sprites) return;
      const names = cfg.sprites(isDark());
      await ensureSprites(names);
      particles.forEach((p, i) => { p.sprite = names[i % names.length]; });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  function injectToggle() {
    const dlgInner = document.querySelector('#settings-dlg .dlg-inner');
    if (!dlgInner || document.getElementById('festive-toggle-row')) return;
    const row = document.createElement('div');
    row.id = 'festive-toggle-row';
    row.className = 'ctl-row';
    const festText = activeFestId ? FESTIVALS[activeFestId].label : 'Auto (No festival today)';
    row.innerHTML =
      `<label class="ctl-label" style="cursor:pointer;margin:0">` +
      `<span>Festive Effects <small style="opacity:.7">(${festText})</small></span>` +
      `<input type="checkbox" id="festive-toggle-cb" ${isEnabled() ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--pri);cursor:pointer">` +
      `</label>`;
    dlgInner.appendChild(row);
    row.querySelector('#festive-toggle-cb').addEventListener('change', (e) => {
      const on = e.target.checked;
      try { localStorage.setItem(PREF_KEY, on ? '1' : '0'); } catch {}
      if (on) startFestival();
      else stopFestival();
    });
  }

  const init = () => {
    injectToggle();
    if (activeFestId && isEnabled()) startFestival();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
