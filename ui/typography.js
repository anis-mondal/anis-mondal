(() => {
  const STORAGE_KEY = 'anis-gsf-typography';
  const DEFAULTS = {
    size: 14.5,
    wght: 450,
    rond: 100,
    wdth: 100,
    grad: 0,
    slnt: 0,
    rad: 1
  };

  let state = { ...DEFAULTS };
  try {
    state = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {}

  const root = document.documentElement;
  let rafId = 0;
  let saveTimer = 0;

  function updateSliderTrack(input) {
    if (!input) return;
    const min = parseFloat(input.min);
    const max = parseFloat(input.max);
    const val = parseFloat(input.value);
    const pct = ((val - min) / (max - min)) * 100;
    input.style.setProperty('--pct', `${pct.toFixed(1)}%`);
  }

  function paintNow() {
    rafId = 0;
    root.style.setProperty('--f-size', `${state.size}px`);
    root.style.setProperty('--f-wght', state.wght);
    root.style.setProperty('--f-rond', state.rond);
    root.style.setProperty('--f-wdth', state.wdth);
    root.style.setProperty('--f-grad', state.grad);
    root.style.setProperty('--f-slnt', state.slnt);
    root.style.setProperty('--rad-k', state.rad);

    const labels = {
      size: `${state.size}px`,
      wght: `${state.wght}`,
      rond: `${state.rond}%`,
      wdth: `${state.wdth}%`,
      grad: `${state.grad}`,
      slnt: `${state.slnt}°`,
      rad:  `${Math.round(state.rad * 100)}%`
    };

    Object.entries(labels).forEach(([key, txt]) => {
      const input = document.getElementById(`gsf-${key}`);
      const out = document.getElementById(`gsf-val-${key}`);
      if (input) {
        input.value = state[key];
        updateSliderTrack(input);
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

  function mountControls() {
    const slot = document.getElementById('font-controls-slot');
    if (!slot) return;

    slot.innerHTML = `
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-rond"><span>Font Roundness (ROND)</span><b id="gsf-val-rond">100%</b></label>
        <input id="gsf-rond" type="range" min="0" max="100" step="1" value="${state.rond}">
      </div>
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-size"><span>Font Size / Height</span><b id="gsf-val-size">14.5px</b></label>
        <input id="gsf-size" type="range" min="13" max="19" step="0.5" value="${state.size}">
      </div>
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-wght"><span>Thickness (Weight)</span><b id="gsf-val-wght">450</b></label>
        <input id="gsf-wght" type="range" min="200" max="740" step="10" value="${state.wght}">
      </div>
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-wdth"><span>Width (Stretch)</span><b id="gsf-val-wdth">100%</b></label>
        <input id="gsf-wdth" type="range" min="50" max="150" step="2" value="${state.wdth}">
      </div>
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-grad"><span>Boldness (Grade)</span><b id="gsf-val-grad">0</b></label>
        <input id="gsf-grad" type="range" min="0" max="100" step="5" value="${state.grad}">
      </div>
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-slnt"><span>Slant (Tilt)</span><b id="gsf-val-slnt">0°</b></label>
        <input id="gsf-slnt" type="range" min="-10" max="0" step="1" value="${state.slnt}">
      </div>
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-rad"><span>UI Corner Roundness</span><b id="gsf-val-rad">100%</b></label>
        <input id="gsf-rad" type="range" min="0.2" max="1.35" step="0.05" value="${state.rad}">
      </div>
      <button class="btn btn-tonal" id="gsf-reset" type="button" style="width:100%">Reset Font Defaults</button>
    `;

    ['size', 'wght', 'rond', 'wdth', 'grad', 'slnt', 'rad'].forEach(key => {
      const input = document.getElementById(`gsf-${key}`);
      input.addEventListener('input', (e) => {
        state[key] = parseFloat(e.target.value);
        updateSliderTrack(input);
        scheduleUpdate();
      });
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
