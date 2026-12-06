(() => {
  const STORAGE_KEY = 'anis-gsf-typography';
  const DEFAULTS = {
    size: 14.5,
    wght: 450,
    rond: 100,
    wdth: 100,
    slnt: 0
  };

  let state = { ...DEFAULTS };
  try {
    state = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {}

  const root = document.documentElement;
  let rafId = 0;
  let saveTimer = 0;

  function syncSliderVisual(key) {
    const input = document.getElementById(`gsf-${key}`);
    if (!input) return;
    const wrap = input.closest('.m3-slider');
    const min = parseFloat(input.min);
    const max = parseFloat(input.max);
    const val = parseFloat(input.value);
    const pct = ((val - min) / (max - min)) * 100;

    const activeTrack = wrap.querySelector('.m3-track-active');
    const inactiveTrack = wrap.querySelector('.m3-track-inactive');
    const thumb = wrap.querySelector('.m3-thumb');

    thumb.style.left = `${pct}%`;

    // দুই পাশে ৮ পিক্সেল গ্যাপ রেখে স্লাইডারের অ্যাক্টিভ ও ইনঅ্যাক্টিভ বার দুটোই রাউন্ডেড থাকবে
    if (pct <= 2) {
      activeTrack.style.width = '0px';
    } else {
      activeTrack.style.width = `calc(${pct}% - 8px)`;
    }

    if (pct >= 98) {
      inactiveTrack.style.width = '0px';
    } else {
      inactiveTrack.style.width = `calc(${100 - pct}% - 8px)`;
    }
  }

  function paintNow() {
    rafId = 0;
    root.style.setProperty('--f-size', `${state.size}px`);
    root.style.setProperty('--f-wght', state.wght);
    root.style.setProperty('--f-rond', state.rond);
    root.style.setProperty('--f-wdth', state.wdth);
    root.style.setProperty('--f-slnt', state.slnt);

    const labels = {
      rond: `${state.rond}%`,
      size: `${state.size}px`,
      wght: `${state.wght}`,
      wdth: `${state.wdth}%`,
      slnt: `${state.slnt}°`
    };

    Object.entries(labels).forEach(([key, txt]) => {
      const input = document.getElementById(`gsf-${key}`);
      const out = document.getElementById(`gsf-val-${key}`);
      if (input) {
        input.value = state[key];
        syncSliderVisual(key);
      }
      if (out) out.textContent = txt;
    });
  }

  function scheduleUpdate() {
    if (!rafId) rafId = requestAnimationFrame(paintNow);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    }, 250);
  }

  function sliderCard(key, title, min, max, step, val) {
    return `
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-${key}"><span>${title}</span><b id="gsf-val-${key}"></b></label>
        <div class="m3-slider">
          <div class="m3-track-active"></div>
          <div class="m3-track-inactive"></div>
          <div class="m3-thumb"></div>
          <input id="gsf-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${val}">
        </div>
      </div>`;
  }

  function mountControls() {
    const slot = document.getElementById('font-controls-slot');
    if (!slot) return;

    slot.innerHTML =
      sliderCard('rond', 'Font Roundness (ROND)', 0, 100, 1, state.rond) +
      sliderCard('size', 'Font Size / Height', 13, 19, 0.5, state.size) +
      sliderCard('wght', 'Thickness (Weight)', 200, 740, 10, state.wght) +
      sliderCard('wdth', 'Width (Stretch)', 50, 150, 2, state.wdth) +
      sliderCard('slnt', 'Slant (Tilt)', -10, 0, 1, state.slnt) +
      `<button class="btn btn-tonal" id="gsf-reset" type="button" style="width:100%">Reset Font Defaults</button>`;

    ['rond', 'size', 'wght', 'wdth', 'slnt'].forEach(key => {
      const input = document.getElementById(`gsf-${key}`);
      const wrap = input.closest('.m3-slider');
      input.addEventListener('input', (e) => {
        state[key] = parseFloat(e.target.value);
        syncSliderVisual(key);
        scheduleUpdate();
      });
      input.addEventListener('pointerdown', () => wrap.classList.add('is-dragging'));
      ['pointerup', 'pointercancel', 'blur'].forEach(evt =>
        input.addEventListener(evt, () => wrap.classList.remove('is-dragging'))
      );
    });

    document.getElementById('gsf-reset').addEventListener('click', () => {
      state = { ...DEFAULTS };
      paintNow();
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    mountControls();
    paintNow();
  });
})();
