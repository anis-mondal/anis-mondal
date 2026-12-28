(() => {
  if (window.__FestFX) return;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  // --- 1. Custom Adaptive Multi-Color Engine (Soft luminous in Dark Mode, Rich jewel-toned in Light Mode) ---
  let hueCursor = Math.random() * 360;
  function makeColor(hue, dark, satBoost = 0, lightShift = 0) {
    const h = ((hue % 360) + 360) % 360;
    if (dark) {
      const s = Math.max(58, Math.min(88, 76 + satBoost));
      const l = Math.max(64, Math.min(82, 72 + lightShift));
      return `hsl(${h.toFixed(0)}, ${s.toFixed(0)}%, ${l.toFixed(0)}%)`;
    }
    const s = Math.max(62, Math.min(92, 80 + satBoost));
    const l = Math.max(36, Math.min(54, 44 + lightShift));
    return `hsl(${h.toFixed(0)}, ${s.toFixed(0)}%, ${l.toFixed(0)}%)`;
  }

  function nextHarmoniousPair(dark, baseHue = null) {
    const h1 = baseHue !== null ? baseHue : (hueCursor = (hueCursor + 137.508 + rand(-12, 12)) % 360);
    const offset = pick([38, 120, 155, 210]);
    const h2 = (h1 + offset) % 360;
    const h3 = (h1 + offset * 0.5) % 360;
    return [
      makeColor(h1, dark, rand(-5, 6), rand(-3, 4)),
      makeColor(h2, dark, rand(-5, 6), rand(-3, 4)),
      makeColor(h3, dark, rand(-4, 5), dark ? 6 : -3)
    ];
  }

  // --- 2. Festival -> Custom Procedural FX Map (20 Distinct Effects) ---
  const FX_MAP = {
    diwali: 'firework', newyear: 'firework', 'july-4': 'firework', 'canada-day': 'firework',
    'australia-day': 'firework', 'swiss-day': 'firework', 'lunar-new-year': 'firework',
    holi: 'gulal',
    birthday: 'confettiPop', 'brazil-carnival': 'confettiPop', 'cinco-de-mayo': 'confettiPop',
    christmas: 'snowGlint', wintersnow: 'snowGlint',
    valentines: 'heartPulse',
    sakura: 'sakuraSwirl',
    songkran: 'waterSplash', 'waitangi-day': 'waterSplash',
    halloween: 'spookyWisp',
    durgapuja: 'diyaAura', ganesh: 'diyaAura', 'loy-krathong': 'diyaAura',
    'eid-fitr': 'moonGlow', 'eid-adha': 'moonGlow', ramadan: 'moonGlow', 'mid-autumn': 'moonGlow',
    'bonfire-night': 'emberRise',
    sankranti: 'kiteWind', 'kodomo-no-hi': 'kiteWind',
    tanabata: 'starWish',
    republic: 'tricolorWave', independence: 'tricolorWave', 'bd-victory': 'tricolorWave',
    'bd-independence': 'tricolorWave', 'bastille-day': 'tricolorWave', 'german-unity': 'tricolorWave',
    'indonesia-indep': 'tricolorWave',
    midsummer: 'sunbeamHalo', nowruz: 'sunbeamHalo',
    'st-patricks': 'cloverSpark',
    'thanksgiving-us': 'autumnGust', 'thanksgiving-ca': 'autumnGust', 'momiji-autumn': 'autumnGust',
    'dia-muertos': 'marigoldRing', pohelaboishakh: 'marigoldRing', 'saraswati-puja': 'marigoldRing',
    earthday: 'leafBreathe', shivaratri: 'leafBreathe',
    'kings-day': 'royalCrownBurst', rakhi: 'royalCrownBurst', janmashtami: 'royalCrownBurst',
    easter: 'royalCrownBurst', oktoberfest: 'royalCrownBurst'
  };

  const NAT_HUES = {
    republic: [28, 138, 222], independence: [28, 138, 222],
    'bd-victory': [152, 354, 46], 'bd-independence': [152, 354, 145],
    'bastille-day': [222, 356, 210], 'german-unity': [45, 4, 34], 'indonesia-indep': [358, 16, 350]
  };

  let sparks = [], rings = [], nextAuto = 0, lastFest = null;

  function reset() { sparks = []; rings = []; nextAuto = 0; lastFest = null; }

  function spawn(festId, x, y, power = 1, dark = false) {
    const kind = FX_MAP[festId];
    if (!kind) return;
    const cap = window.innerWidth < 760 ? 130 : 210;
    const [c1, c2, c3] = nextHarmoniousPair(dark);

    if (kind === 'firework') {
      rings.push({ kind: 'glow', x, y, r: 2, maxR: rand(24, 42) * power, life: 0, dur: rand(0.28, 0.42), color: c1, core: dark ? '#fff9e6' : c3 });
      const n = Math.round(rand(16, 22) * power);
      for (let i = 0; i < n && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / n + rand(-0.12, 0.12), sp = rand(46, 132) * power;
        sparks.push({
          kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          sz: i % 3 === 0 ? rand(2.0, 3.1) : rand(1.3, 2.2), life: 0, dur: rand(0.52, 0.92),
          drag: rand(2.4, 3.5), grav: rand(44, 78), color: i % 3 === 0 ? c2 : (i % 5 === 0 ? c3 : c1),
          tail: 1.9, tw: rand(0, 6.28), crackle: true
        });
      }
      for (let i = 0; i < 6 && sparks.length < cap; i++) {
        const a = rand(0, 6.28), sp = rand(18, 54) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.3, 2.1), life: 0, dur: rand(0.42, 0.72), drag: 3.4, grav: 32, color: c3, tw: rand(0, 6.28) });
      }
    } else if (kind === 'gulal') {
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(34, 58) * power, life: 0, dur: rand(0.40, 0.62), color: c1 });
      const n = Math.round(rand(15, 21) * power);
      for (let i = 0; i < n && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / n + rand(-0.15, 0.15), sp = rand(48, 138) * power;
        sparks.push({ kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.8, 3.4), life: 0, dur: rand(0.55, 0.95), drag: rand(2.5, 3.6), grav: rand(26, 52), color: i % 2 === 0 ? c1 : c2, tail: 1.4, tw: rand(0, 6.28) });
      }
    } else if (kind === 'confettiPop') {
      const n = Math.round(rand(12, 18) * power);
      for (let i = 0; i < n && sparks.length < cap; i++) {
        const a = -Math.PI * 0.5 + rand(-1.05, 1.05), sp = rand(52, 145) * power, [rc] = nextHarmoniousPair(dark);
        sparks.push({ kind: 'ribbon', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(2.6, 4.4), life: 0, dur: rand(0.65, 1.15), drag: 2.1, grav: 92, color: rc, rot: rand(0, 6.28), vrot: rand(-7, 7), tw: rand(0, 6.28) });
      }
    } else if (kind === 'snowGlint') {
      const col = dark ? makeColor(210, true, -10, 8) : makeColor(214, false, -6, 6);
      rings.push({ kind: 'star4', x, y, r: 2, maxR: rand(10, 18) * power, life: 0, dur: rand(0.65, 1.05), color: col });
      for (let i = 0; i < 7 && sparks.length < cap; i++) {
        const a = rand(0, 6.28), sp = rand(12, 42) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + 12, sz: rand(1.2, 2.2), life: 0, dur: rand(0.6, 1.0), drag: 2.0, grav: 14, color: col, tw: rand(0, 6.28) });
      }
    } else if (kind === 'heartPulse') {
      const col = makeColor(rand(338, 356), dark, 6, 0);
      rings.push({ kind: 'heart', x, y, r: 4, maxR: rand(22, 36) * power, life: 0, dur: rand(0.7, 1.05), color: col });
      for (let i = 0; i < 8 && sparks.length < cap; i++) {
        const a = rand(0, 6.28), sp = rand(22, 68) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18, sz: rand(1.6, 2.8), life: 0, dur: rand(0.6, 0.95), drag: 2.6, grav: -18, color: i % 2 ? col : makeColor(324, dark), tw: rand(0, 6.28) });
      }
    } else if (kind === 'sakuraSwirl') {
      const col = makeColor(rand(335, 352), dark, -4, 4);
      rings.push({ kind: 'arc', x, y, r: 6, maxR: rand(24, 42) * power, life: 0, dur: rand(0.65, 1.0), color: col, a0: rand(0, 6.28) });
      for (let i = 0; i < 8 && sparks.length < cap; i++) {
        const a = rand(0, 6.28), sp = rand(24, 72) * power;
        sparks.push({ kind: 'petal', x, y, px: x, py: y, vx: Math.cos(a) * sp + 16, vy: Math.sin(a) * sp, sz: rand(2.2, 3.6), life: 0, dur: rand(0.7, 1.15), drag: 2.2, grav: 20, color: col, rot: rand(0, 6.28), vrot: rand(-4, 4), tw: rand(0, 6.28) });
      }
    } else if (kind === 'waterSplash') {
      const col = makeColor(rand(192, 208), dark, 4, 2);
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(26, 46) * power, life: 0, dur: rand(0.55, 0.85), color: col });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12 + rand(-0.15, 0.15), sp = rand(40, 110) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 24, sz: rand(1.6, 3.0), life: 0, dur: rand(0.5, 0.85), drag: 2.2, grav: 98, color: col, tw: rand(0, 6.28) });
      }
    } else if (kind === 'spookyWisp') {
      const col = pick([makeColor(276, dark, 4, 0), makeColor(28, dark, 8, 0)]);
      rings.push({ kind: 'glow', x, y, r: 3, maxR: rand(24, 38) * power, life: 0, dur: rand(0.55, 0.85), color: col, core: col });
      for (let i = 0; i < 9 && sparks.length < cap; i++) {
        const a = rand(0, 6.28), sp = rand(18, 56) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 26, sz: rand(1.8, 3.2), life: 0, dur: rand(0.7, 1.15), drag: 1.8, grav: -24, color: col, tw: rand(0, 6.28) });
      }
    } else if (kind === 'diyaAura' || kind === 'emberRise') {
      const hBase = kind === 'diyaAura' ? rand(32, 46) : rand(14, 34), col = makeColor(hBase, dark, 8, 0);
      rings.push({ kind: 'glow', x, y, r: 2, maxR: rand(20, 34) * power, life: 0, dur: rand(0.5, 0.8), color: col, core: dark ? '#fff8dc' : col });
      for (let i = 0; i < 10 && sparks.length < cap; i++) {
        const a = -Math.PI * 0.5 + rand(-0.9, 0.9), sp = rand(28, 86) * power;
        sparks.push({ kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.4, 2.5), life: 0, dur: rand(0.6, 1.05), drag: 1.9, grav: -28, color: i % 2 ? col : makeColor(hBase + 12, dark), tail: 1.7, tw: rand(0, 6.28) });
      }
    } else if (kind === 'moonGlow') {
      const col = makeColor(rand(42, 52), dark, -4, 4);
      rings.push({ kind: 'ring', x, y, r: 4, maxR: rand(24, 40) * power, life: 0, dur: rand(0.7, 1.05), color: col });
      rings.push({ kind: 'star4', x, y, r: 2, maxR: rand(10, 16) * power, life: 0, dur: rand(0.65, 0.95), color: col });
      for (let i = 0; i < 8 && sparks.length < cap; i++) {
        const a = rand(0, 6.28), sp = rand(14, 44) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.3, 2.3), life: 0, dur: rand(0.65, 1.05), drag: 2.2, grav: -8, color: col, tw: rand(0, 6.28) });
      }
    } else if (kind === 'kiteWind') {
      const col = makeColor(rand(195, 215), dark, -8, 2);
      rings.push({ kind: 'arc', x, y, r: 10, maxR: rand(34, 54) * power, life: 0, dur: rand(0.55, 0.85), color: col, a0: rand(-0.6, 0.6) });
      for (let i = 0; i < 7 && sparks.length < cap; i++) {
        sparks.push({ kind: 'streak', x: x + rand(-12, 12), y: y + rand(-12, 12), px: x, py: y, vx: rand(65, 130) * power, vy: rand(-24, 18), sz: rand(1.3, 2.2), life: 0, dur: rand(0.45, 0.78), drag: 2.4, grav: -6, color: i % 2 ? col : c1, tail: 2.4, tw: rand(0, 6.28) });
      }
    } else if (kind === 'starWish') {
      const a = rand(0.35, 0.65), sp = rand(140, 210) * power;
      sparks.push({ kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: 2.8, life: 0, dur: rand(0.48, 0.75), drag: 1.5, grav: 12, color: c1, tail: 3.6, tw: rand(0, 6.28) });
      rings.push({ kind: 'star4', x, y, r: 2, maxR: rand(12, 18) * power, life: 0, dur: 0.55, color: c2 });
    } else if (kind === 'tricolorWave') {
      const hues = NAT_HUES[festId] || [28, 138, 222], cols = hues.map((h) => makeColor(h, dark, 6, 0));
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(26, 44) * power, life: 0, dur: 0.52, color: cols[0] });
      const n = Math.round(rand(12, 18) * power);
      for (let i = 0; i < n && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / n + rand(-0.1, 0.1), sp = rand(42, 118) * power;
        sparks.push({ kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.6, 2.7), life: 0, dur: rand(0.5, 0.85), drag: 2.6, grav: 44, color: cols[i % cols.length], tail: 1.7, tw: rand(0, 6.28) });
      }
    } else if (kind === 'sunbeamHalo') {
      const col = makeColor(rand(40, 52), dark, 8, 2);
      rings.push({ kind: 'glow', x, y, r: 4, maxR: rand(28, 46) * power, life: 0, dur: 0.65, color: col, core: dark ? '#fffde7' : col });
      for (let i = 0; i < 10 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 10, sp = rand(36, 92) * power;
        sparks.push({ kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: 1.8, life: 0, dur: 0.58, drag: 2.8, grav: 0, color: col, tail: 2.2, tw: rand(0, 6.28) });
      }
    } else if (kind === 'cloverSpark') {
      const em = makeColor(138, dark, 6, 0), gd = makeColor(46, dark, 8, 2);
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(24, 40) * power, life: 0, dur: 0.58, color: em });
      for (let i = 0; i < 10 && sparks.length < cap; i++) {
        const a = rand(0, 6.28), sp = rand(30, 88) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.6, 2.7), life: 0, dur: 0.68, drag: 2.5, grav: 28, color: i % 3 === 0 ? gd : em, tw: rand(0, 6.28) });
      }
    } else if (kind === 'autumnGust') {
      const col = makeColor(rand(18, 38), dark, 6, 0);
      rings.push({ kind: 'arc', x, y, r: 8, maxR: rand(28, 44) * power, life: 0, dur: 0.68, color: col, a0: rand(0, 6.28) });
      for (let i = 0; i < 9 && sparks.length < cap; i++) {
        const a = rand(-0.6, 0.8), sp = rand(38, 96) * power;
        sparks.push({ kind: 'petal', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(2.0, 3.2), life: 0, dur: 0.85, drag: 2.1, grav: 32, color: i % 2 ? col : makeColor(8, dark), rot: rand(0, 6.28), vrot: rand(-5, 5), tw: rand(0, 6.28) });
      }
    } else if (kind === 'marigoldRing') {
      const col = makeColor(rand(32, 46), dark, 10, 0);
      for (let i = 0; i < 10 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 10, sp = rand(32, 72) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(2.0, 3.0), life: 0, dur: 0.72, drag: 2.8, grav: 16, color: i % 2 ? col : makeColor(18, dark), tw: rand(0, 6.28) });
      }
    } else if (kind === 'leafBreathe') {
      const col = makeColor(rand(148, 174), dark, 2, 2);
      rings.push({ kind: 'glow', x, y, r: 3, maxR: rand(22, 36) * power, life: 0, dur: 0.78, color: col, core: col });
      for (let i = 0; i < 7 && sparks.length < cap; i++) {
        const a = rand(0, 6.28), sp = rand(14, 42) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12, sz: rand(1.6, 2.6), life: 0, dur: 0.95, drag: 1.8, grav: -10, color: col, tw: rand(0, 6.28) });
      }
    } else {
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(26, 44) * power, life: 0, dur: 0.56, color: c1 });
      const n = Math.round(rand(12, 16) * power);
      for (let i = 0; i < n && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / n, sp = rand(40, 105) * power;
        sparks.push({ kind: 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.7, 2.9), life: 0, dur: 0.68, drag: 2.6, grav: 38, color: i % 2 ? c1 : c2, tw: rand(0, 6.28) });
      }
    }
  }

  function step(ctx, festId, W, H, dtFrame, elapsed, dark, running) {
    if (!festId || !FX_MAP[festId] || !running) {
      if (sparks.length || rings.length) reset();
      return;
    }
    if (lastFest !== festId) { reset(); lastFest = festId; }
    const now = performance.now();
    if (now >= nextAuto) {
      nextAuto = now + rand(1250, 2100);
      spawn(festId, rand(W * 0.14, W * 0.86), rand(H * 0.14, H * 0.76), rand(0.82, 1.08), dark);
    }
    if (!sparks.length && !rings.length) return;

    ctx.save();
    if (dark) ctx.globalCompositeOperation = 'lighter';

    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.life += dtFrame;
      if (rg.life >= rg.dur) { rings.splice(i, 1); continue; }
      const u = rg.life / rg.dur, ease = 1 - Math.pow(1 - u, 3);
      const r = rg.r + (rg.maxR - rg.r) * ease, al = (1 - u) * (dark ? 0.44 : 0.32);

      if (rg.kind === 'glow') {
        const g = ctx.createRadialGradient(rg.x, rg.y, 0, rg.x, rg.y, r);
        g.addColorStop(0, rg.core); g.addColorStop(0.5, rg.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = al; ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, r, 0, Math.PI * 2); ctx.fill();
      } else if (rg.kind === 'ring') {
        const g = ctx.createRadialGradient(rg.x, rg.y, r * 0.55, rg.x, rg.y, r);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.65, rg.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = al * 0.52; ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, r, 0, Math.PI * 2); ctx.fill();
      } else if (rg.kind === 'arc') {
        const g = ctx.createRadialGradient(rg.x, rg.y, 0, rg.x, rg.y, r * 0.72);
        g.addColorStop(0, rg.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = al * 0.36; ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, r * 0.72, 0, Math.PI * 2); ctx.fill();
      } else if (rg.kind === 'star4') {
        ctx.globalAlpha = Math.sin(u * Math.PI) * (dark ? 0.85 : 0.72); ctx.fillStyle = rg.color;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4, rad = k % 2 === 0 ? r : r * 0.24;
          if (k === 0) ctx.moveTo(rg.x + Math.cos(ang) * rad, rg.y + Math.sin(ang) * rad);
          else ctx.lineTo(rg.x + Math.cos(ang) * rad, rg.y + Math.sin(ang) * rad);
        }
        ctx.closePath(); ctx.fill();
      } else if (rg.kind === 'heart') {
        const s = r * 0.055;
        ctx.save(); ctx.translate(rg.x, rg.y); ctx.scale(s, s);
        ctx.globalAlpha = al * 1.2; ctx.strokeStyle = rg.color; ctx.lineWidth = Math.max(0.8, 2 / Math.max(0.4, s));
        ctx.beginPath(); ctx.moveTo(0, 6);
        ctx.bezierCurveTo(-14, -4, -12, -16, 0, -7);
        ctx.bezierCurveTo(12, -16, 14, -4, 0, 6);
        ctx.stroke(); ctx.restore();
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dtFrame;
      if (s.life >= s.dur) { sparks.splice(i, 1); continue; }
      s.px = s.x; s.py = s.y;
      const decay = Math.exp(-s.drag * dtFrame);
      s.vx *= decay; s.vy = s.vy * decay + s.grav * dtFrame;
      s.x += s.vx * dtFrame; s.y += s.vy * dtFrame;

      const u = s.life / s.dur;
      const fade = u < 0.14 ? (u / 0.14) : Math.pow(1 - (u - 0.14) / 0.86, 1.4);
      const flick = s.crackle && u > 0.55 ? (0.42 + 0.58 * Math.abs(Math.sin(elapsed * 26 + s.tw))) : (0.8 + 0.2 * Math.sin(elapsed * 16 + s.tw));
      const alpha = Math.max(0, Math.min(1, fade * flick * (dark ? 0.92 : 0.84)));

      if (s.kind === 'streak') {
        const tx = s.x - (s.x - s.px) * (s.tail || 1.6), ty = s.y - (s.y - s.py) * (s.tail || 1.6);
        ctx.globalAlpha = alpha * 0.70; ctx.strokeStyle = s.color; ctx.lineWidth = Math.max(0.8, s.sz * (1 - u * 0.45)); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(s.x, s.y); ctx.stroke();
        ctx.globalAlpha = alpha; ctx.fillStyle = (dark && u < 0.3) ? '#fff9e6' : s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(0.7, s.sz * 0.58 * (1 - u * 0.3)), 0, Math.PI * 2); ctx.fill();
      } else if (s.kind === 'ribbon' || s.kind === 'petal') {
        s.rot += (s.vrot || 0) * dtFrame;
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
        ctx.scale(0.5 + 0.5 * Math.abs(Math.cos(elapsed * 6 + s.tw)), 1);
        ctx.globalAlpha = alpha; ctx.fillStyle = s.color;
        if (s.kind === 'ribbon') ctx.fillRect(-s.sz, -s.sz * 0.42, s.sz * 2, s.sz * 0.84);
        else { ctx.beginPath(); ctx.ellipse(0, 0, s.sz, s.sz * 0.52, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      } else {
        ctx.globalAlpha = alpha; ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(0.7, s.sz * (1 - u * 0.3)), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  window.__FestFX = { makeColor, nextHarmoniousPair, spawn, step, reset, has: (id) => !!FX_MAP[id] };
})();
