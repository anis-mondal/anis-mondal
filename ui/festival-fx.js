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

  // --- 2. Festival -> Bespoke Procedural Burst Map (25 Distinct Effects) ---
  const FX_MAP = {
    diwali: 'firework', newyear: 'firework', 'july-4': 'firework', 'canada-day': 'firework',
    'australia-day': 'firework', 'swiss-day': 'firework', 'lunar-new-year': 'firework',
    holi: 'gulal',
    birthday: 'confettiPop', 'brazil-carnival': 'confettiPop', 'cinco-de-mayo': 'confettiPop',
    christmas: 'crystalBurst', wintersnow: 'crystalBurst',
    valentines: 'heartBurst',
    sakura: 'sakuraSwirl',
    songkran: 'waterSplash', 'waitangi-day': 'waterSplash',
    halloween: 'spookySpiral',
    durgapuja: 'lotusBloom', ganesh: 'lotusBloom',
    'loy-krathong': 'diyaAura',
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
    earthday: 'natureBloom',
    shivaratri: 'trishulAura',
    rakhi: 'rakhiThread',
    janmashtami: 'peacockPlume',
    easter: 'pastelBloom',
    oktoberfest: 'bavarianSpark',
    'kings-day': 'royalGoldBurst'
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
    const cap = window.innerWidth < 760 ? 68 : 115;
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
      const n = Math.round(rand(14, 20) * power);
      for (let i = 0; i < n && sparks.length < cap; i++) {
        const a = -Math.PI * 0.5 + rand(-1.15, 1.15), sp = rand(56, 148) * power, [rc] = nextHarmoniousPair(dark);
        sparks.push({ kind: 'ribbon', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(2.6, 4.4), life: 0, dur: rand(0.65, 1.15), drag: 2.1, grav: 92, color: rc, rot: rand(0, 6.28), vrot: rand(-7, 7), tw: rand(0, 6.28) });
      }
    } else if (kind === 'crystalBurst') {
      const isXmas = festId === 'christmas';
      const icy = dark ? makeColor(206, true, -6, 10) : makeColor(214, false, 4, 4);
      const frost = dark ? '#eef7ff' : makeColor(198, false, 8, -2);
      const xmasCols = isXmas
        ? [makeColor(352, dark, 8, 0), makeColor(145, dark, 6, 0), makeColor(44, dark, 10, 2), frost]
        : [icy, frost, makeColor(222, dark, -4, 6), icy];
      rings.push({ kind: 'glow', x, y, r: 3, maxR: rand(22, 34) * power, life: 0, dur: rand(0.48, 0.72), color: isXmas ? xmasCols[2] : icy, core: frost });
      rings.push({ kind: 'snowFlower', x, y, r: 3, maxR: rand(16, 24) * power, life: 0, dur: rand(0.62, 0.96), color: isXmas ? xmasCols[0] : icy, core: frost, rot0: rand(0, 6.28) });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12 + rand(-0.14, 0.14), sp = rand(30, 92) * power;
        const col = xmasCols[i % xmasCols.length];
        sparks.push({
          kind: i % 3 === 0 ? 'bauble' : (i % 3 === 1 ? 'roundPill' : 'dot'),
          x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (isXmas ? 10 : 0),
          sz: i % 3 === 0 ? rand(2.6, 4.0) : rand(1.8, 3.0),
          life: 0, dur: rand(0.60, 1.02), drag: 2.3, grav: isXmas ? 36 : 18,
          color: col, rot: a, vrot: rand(-3.5, 3.5), tw: rand(0, 6.28)
        });
      }
    } else if (kind === 'heartBurst') {
      const col = makeColor(rand(338, 356), dark, 8, 0), rose = makeColor(324, dark, 6, 4);
      rings.push({ kind: 'heart', x, y, r: 4, maxR: rand(24, 38) * power, life: 0, dur: rand(0.65, 1.0), color: col });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12 + rand(-0.14, 0.14), sp = rand(32, 92) * power;
        sparks.push({ kind: i % 3 === 0 ? 'petal' : 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, sz: rand(1.8, 3.0), life: 0, dur: rand(0.60, 0.98), drag: 2.5, grav: -16, color: i % 2 ? col : rose, rot: rand(0, 6.28), vrot: rand(-4, 4), tw: rand(0, 6.28) });
      }
    } else if (kind === 'sakuraSwirl') {
      const col = makeColor(rand(336, 352), dark, -2, 4), blush = makeColor(346, dark, 8, 8);
      rings.push({ kind: 'glow', x, y, r: 4, maxR: rand(22, 36) * power, life: 0, dur: rand(0.55, 0.85), color: col, core: blush });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12 + rand(-0.18, 0.18), sp = rand(28, 88) * power;
        sparks.push({ kind: 'petal', x, y, px: x, py: y, vx: Math.cos(a) * sp + 18, vy: Math.sin(a) * sp, sz: rand(2.2, 3.6), life: 0, dur: rand(0.68, 1.12), drag: 2.2, grav: 22, color: i % 3 === 0 ? blush : col, rot: rand(0, 6.28), vrot: rand(-5, 5), tw: rand(0, 6.28) });
      }
    } else if (kind === 'waterSplash') {
      const col = makeColor(rand(192, 208), dark, 6, 2), aqua = makeColor(178, dark, 8, 4);
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(28, 48) * power, life: 0, dur: rand(0.52, 0.82), color: col });
      for (let i = 0; i < 14 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 14 + rand(-0.15, 0.15), sp = rand(44, 118) * power;
        sparks.push({ kind: i % 3 === 0 ? 'streak' : 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 28, sz: rand(1.6, 3.0), life: 0, dur: rand(0.50, 0.85), drag: 2.1, grav: 105, color: i % 2 ? col : aqua, tail: 1.5, tw: rand(0, 6.28) });
      }
    } else if (kind === 'spookySpiral') {
      const purp = makeColor(276, dark, 8, 0), pump = makeColor(26, dark, 10, 0), gold = makeColor(48, dark, 10, 4);
      rings.push({ kind: 'glow', x, y, r: 3, maxR: rand(26, 42) * power, life: 0, dur: rand(0.50, 0.80), color: purp, core: pump });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12 + rand(-0.15, 0.15), sp = rand(30, 88) * power;
        sparks.push({ kind: i % 2 === 0 ? 'streak' : 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 22, sz: rand(1.7, 3.0), life: 0, dur: rand(0.62, 1.05), drag: 2.0, grav: -20, color: i % 3 === 0 ? gold : (i % 2 ? purp : pump), tail: 1.7, tw: rand(0, 6.28), crackle: true });
      }
    } else if (kind === 'lotusBloom') {
      const sindoor = makeColor(352, dark, 10, 0), gold = makeColor(42, dark, 10, 2), pink = makeColor(332, dark, 6, 4);
      rings.push({ kind: 'glow', x, y, r: 3, maxR: rand(26, 40) * power, life: 0, dur: rand(0.48, 0.76), color: gold, core: dark ? '#fff7d6' : sindoor });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12, sp = rand(36, 98) * power;
        sparks.push({ kind: i % 2 === 0 ? 'petal' : 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(2.0, 3.3), life: 0, dur: rand(0.58, 0.96), drag: 2.5, grav: 24, color: i % 3 === 0 ? gold : (i % 2 ? sindoor : pink), rot: a, vrot: rand(-3, 3), tail: 1.6, tw: rand(0, 6.28) });
      }
    } else if (kind === 'diyaAura' || kind === 'emberRise') {
      const hBase = kind === 'diyaAura' ? rand(32, 46) : rand(14, 34), col = makeColor(hBase, dark, 8, 0);
      rings.push({ kind: 'glow', x, y, r: 2, maxR: rand(22, 36) * power, life: 0, dur: rand(0.48, 0.78), color: col, core: dark ? '#fff8dc' : col });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = -Math.PI * 0.5 + rand(-1.0, 1.0), sp = rand(32, 96) * power;
        sparks.push({ kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.4, 2.6), life: 0, dur: rand(0.58, 1.02), drag: 1.9, grav: -28, color: i % 2 ? col : makeColor(hBase + 14, dark), tail: 1.8, tw: rand(0, 6.28), crackle: true });
      }
    } else if (kind === 'moonGlow') {
      const gold = makeColor(rand(42, 52), dark, 2, 4), teal = makeColor(168, dark, 4, 2);
      rings.push({ kind: 'ring', x, y, r: 4, maxR: rand(26, 42) * power, life: 0, dur: rand(0.65, 1.0), color: gold });
      rings.push({ kind: 'star4', x, y, r: 2, maxR: rand(12, 18) * power, life: 0, dur: rand(0.60, 0.92), color: gold });
      for (let i = 0; i < 10 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 10 + rand(-0.15, 0.15), sp = rand(22, 68) * power;
        sparks.push({ kind: i % 3 === 0 ? 'streak' : 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.4, 2.4), life: 0, dur: rand(0.60, 0.98), drag: 2.3, grav: -10, color: i % 3 === 0 ? teal : gold, tail: 1.5, tw: rand(0, 6.28), crackle: true });
      }
    } else if (kind === 'kiteWind') {
      const col = makeColor(rand(195, 215), dark, 2, 2);
      rings.push({ kind: 'glow', x, y, r: 6, maxR: rand(26, 42) * power, life: 0, dur: rand(0.45, 0.72), color: col, core: c1 });
      for (let i = 0; i < 10 && sparks.length < cap; i++) {
        const a = rand(-0.7, 0.5), sp = rand(65, 140) * power;
        sparks.push({ kind: i % 3 === 0 ? 'ribbon' : 'streak', x: x + rand(-8, 8), y: y + rand(-8, 8), px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.6, 2.8), life: 0, dur: rand(0.48, 0.82), drag: 2.2, grav: -6, color: i % 2 ? col : c1, rot: a, vrot: rand(-4, 4), tail: 2.4, tw: rand(0, 6.28) });
      }
    } else if (kind === 'starWish') {
      for (let k = 0; k < 2 && sparks.length < cap; k++) {
        const a = rand(0.28, 0.68), sp = rand(135, 205) * power;
        sparks.push({ kind: 'streak', x: x + rand(-8, 8), y: y + rand(-8, 8), px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: 2.6, life: 0, dur: rand(0.48, 0.78), drag: 1.5, grav: 10, color: k === 0 ? c1 : c2, tail: 3.4, tw: rand(0, 6.28), crackle: true });
      }
      rings.push({ kind: 'star4', x, y, r: 2, maxR: rand(12, 20) * power, life: 0, dur: 0.58, color: c3 });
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
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12, sp = rand(38, 96) * power;
        sparks.push({ kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: 1.9, life: 0, dur: 0.58, drag: 2.8, grav: 0, color: col, tail: 2.2, tw: rand(0, 6.28) });
      }
    } else if (kind === 'cloverSpark') {
      const em = makeColor(138, dark, 8, 0), gd = makeColor(46, dark, 10, 2);
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(26, 42) * power, life: 0, dur: 0.56, color: em });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12 + rand(-0.14, 0.14), sp = rand(34, 96) * power;
        sparks.push({ kind: i % 3 === 0 ? 'streak' : 'petal', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.8, 3.0), life: 0, dur: 0.68, drag: 2.5, grav: 28, color: i % 3 === 0 ? gd : em, rot: a, vrot: rand(-4, 4), tail: 1.6, tw: rand(0, 6.28) });
      }
    } else if (kind === 'autumnGust') {
      const col = makeColor(rand(18, 38), dark, 6, 0), crim = makeColor(6, dark, 8, 0);
      rings.push({ kind: 'glow', x, y, r: 4, maxR: rand(22, 36) * power, life: 0, dur: 0.55, color: col, core: col });
      for (let i = 0; i < 11 && sparks.length < cap; i++) {
        const a = rand(-0.7, 0.9), sp = rand(40, 102) * power;
        sparks.push({ kind: 'petal', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(2.2, 3.4), life: 0, dur: 0.85, drag: 2.1, grav: 32, color: i % 2 ? col : crim, rot: rand(0, 6.28), vrot: rand(-5, 5), tw: rand(0, 6.28) });
      }
    } else if (kind === 'marigoldRing') {
      const gold = makeColor(rand(34, 46), dark, 10, 0), org = makeColor(18, dark, 10, 0);
      rings.push({ kind: 'glow', x, y, r: 3, maxR: rand(24, 38) * power, life: 0, dur: 0.52, color: gold, core: org });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12, sp = rand(36, 86) * power;
        sparks.push({ kind: 'petal', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(2.2, 3.3), life: 0, dur: 0.72, drag: 2.6, grav: 20, color: i % 2 ? gold : org, rot: a, vrot: rand(-4, 4), tw: rand(0, 6.28) });
      }
    } else if (kind === 'natureBloom') {
      const leaf = makeColor(rand(132, 158), dark, 6, 0), sky = makeColor(198, dark, 6, 4);
      rings.push({ kind: 'glow', x, y, r: 3, maxR: rand(24, 38) * power, life: 0, dur: 0.68, color: leaf, core: sky });
      for (let i = 0; i < 10 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 10 + rand(-0.15, 0.15), sp = rand(28, 76) * power;
        sparks.push({ kind: i % 2 ? 'petal' : 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14, sz: rand(1.8, 3.0), life: 0, dur: 0.85, drag: 2.1, grav: -8, color: i % 3 === 0 ? sky : leaf, rot: a, vrot: rand(-4, 4), tw: rand(0, 6.28) });
      }
    } else if (kind === 'trishulAura') {
      const ice = makeColor(216, dark, 6, 6), vio = makeColor(262, dark, 6, 2);
      rings.push({ kind: 'star4', x, y, r: 2, maxR: rand(14, 22) * power, life: 0, dur: 0.62, color: ice });
      for (let i = 0; i < 12 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 12, sp = rand(34, 88) * power;
        sparks.push({ kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.5, 2.5), life: 0, dur: 0.65, drag: 2.6, grav: -10, color: i % 2 ? ice : vio, tail: 2.0, tw: rand(0, 6.28), crackle: true });
      }
    } else if (kind === 'rakhiThread') {
      const crim = makeColor(348, dark, 10, 0), gold = makeColor(44, dark, 10, 2);
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(26, 42) * power, life: 0, dur: 0.56, color: gold });
      for (let i = 0; i < 14 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 14, sp = rand(38, 98) * power;
        sparks.push({ kind: i % 2 === 0 ? 'streak' : 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.8, 3.0), life: 0, dur: 0.66, drag: 2.5, grav: 28, color: i % 2 ? crim : gold, tail: 1.8, tw: rand(0, 6.28), crackle: true });
      }
    } else if (kind === 'peacockPlume') {
      const teal = makeColor(172, dark, 10, 0), royal = makeColor(226, dark, 10, 0), gold = makeColor(46, dark, 10, 2);
      rings.push({ kind: 'glow', x, y, r: 3, maxR: rand(26, 42) * power, life: 0, dur: 0.58, color: teal, core: gold });
      for (let i = 0; i < 14 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 14, sp = rand(36, 98) * power;
        sparks.push({ kind: i % 3 === 0 ? 'petal' : 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.9, 3.2), life: 0, dur: 0.72, drag: 2.4, grav: 20, color: i % 3 === 0 ? gold : (i % 2 ? teal : royal), rot: a, vrot: rand(-3, 3), tail: 1.7, tw: rand(0, 6.28) });
      }
    } else if (kind === 'pastelBloom') {
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(26, 42) * power, life: 0, dur: 0.54, color: c1 });
      for (let i = 0; i < 14 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 14 + rand(-0.12, 0.12), sp = rand(38, 102) * power, [pc] = nextHarmoniousPair(dark);
        sparks.push({ kind: i % 2 ? 'petal' : 'dot', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12, sz: rand(2.0, 3.2), life: 0, dur: 0.72, drag: 2.4, grav: 44, color: pc, rot: a, vrot: rand(-4, 4), tw: rand(0, 6.28) });
      }
    } else if (kind === 'bavarianSpark') {
      const blue = makeColor(204, dark, 10, 0), gold = makeColor(44, dark, 10, 2);
      rings.push({ kind: 'ring', x, y, r: 3, maxR: rand(26, 42) * power, life: 0, dur: 0.52, color: blue });
      for (let i = 0; i < 14 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 14, sp = rand(40, 108) * power;
        sparks.push({ kind: 'ribbon', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(2.4, 3.8), life: 0, dur: 0.72, drag: 2.4, grav: 52, color: i % 2 ? blue : gold, rot: a, vrot: rand(-6, 6), tw: rand(0, 6.28) });
      }
    } else {
      const org = makeColor(28, dark, 10, 0), gold = makeColor(46, dark, 10, 4);
      rings.push({ kind: 'glow', x, y, r: 3, maxR: rand(26, 42) * power, life: 0, dur: 0.52, color: org, core: gold });
      for (let i = 0; i < 14 && sparks.length < cap; i++) {
        const a = (Math.PI * 2 * i) / 14, sp = rand(42, 112) * power;
        sparks.push({ kind: 'streak', x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sz: rand(1.8, 3.0), life: 0, dur: 0.68, drag: 2.5, grav: 42, color: i % 2 ? org : gold, tail: 1.8, tw: rand(0, 6.28), crackle: true });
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
      nextAuto = now + rand(2300, 3800);
      spawn(festId, rand(W * 0.14, W * 0.86), rand(H * 0.14, H * 0.76), rand(0.72, 0.94), dark);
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
      } else if (rg.kind === 'snowFlower') {
        const p = Math.sin(u * Math.PI);
        ctx.save(); ctx.translate(rg.x, rg.y); ctx.rotate((rg.rot0 || 0) + u * 0.65);
        ctx.globalAlpha = p * (dark ? 0.72 : 0.62); ctx.fillStyle = rg.color;
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3;
          ctx.beginPath(); ctx.arc(Math.cos(ang) * r * 0.48, Math.sin(ang) * r * 0.48, r * 0.34, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = p * (dark ? 0.92 : 0.80); ctx.fillStyle = rg.core || '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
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
        ctx.globalAlpha = al * 1.15; ctx.strokeStyle = rg.color; ctx.lineWidth = Math.max(0.8, 2 / Math.max(0.4, s));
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
      } else if (s.kind === 'bauble') {
        const rad = Math.max(1.1, s.sz * (1 - u * 0.28));
        ctx.globalAlpha = alpha; ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, rad, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = alpha * 0.72; ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(s.x - rad * 0.32, s.y - rad * 0.32, rad * 0.32, 0, Math.PI * 2); ctx.fill();
      } else if (s.kind === 'roundPill') {
        s.rot += (s.vrot || 0) * dtFrame;
        const pw = Math.max(2.2, s.sz * 2.1 * (1 - u * 0.25)), ph = Math.max(1.2, s.sz * 0.95 * (1 - u * 0.25));
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
        ctx.globalAlpha = alpha; ctx.fillStyle = s.color;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, ph * 0.5);
        else ctx.ellipse(0, 0, pw * 0.5, ph * 0.5, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.restore();
      } else {
        ctx.globalAlpha = alpha; ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(0.7, s.sz * (1 - u * 0.3)), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  window.__FestFX = { makeColor, nextHarmoniousPair, spawn, step, reset, has: (id) => !!FX_MAP[id] };
})();
