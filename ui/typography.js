(() => {
  const STORAGE_KEY = 'anis-gsf-typography';
  const DEFAULTS = {
    size: 16.5,
    wght: 450,
    rond: 100, // ডিফল্ট ১০০% রাউন্ডেড রাখা হয়েছে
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

  // CSS ভ্যারিয়েবল আপডেট ফাংশন
  function applyTypography() {
    root.style.setProperty('--f-size', `${state.size}px`);
    root.style.setProperty('--f-wght', state.wght);
    root.style.setProperty('--f-rond', state.rond);
    root.style.setProperty('--f-wdth', state.wdth);
    root.style.setProperty('--f-grad', state.grad);
    root.style.setProperty('--f-slnt', state.slnt);
    root.style.setProperty('--rad-k', state.rad);

    // স্লাইডার ও লেবেল সিঙ্ক করা
    const fields = {
      size: `${state.size}px`,
      wght: `${state.wght}`,
      rond: `${state.rond}%`,
      wdth: `${state.wdth}%`,
      grad: `${state.grad}`,
      slnt: `${state.slnt}°`,
      rad:  `${Math.round(state.rad * 100)}%`
    };

    Object.entries(fields).forEach(([key, label]) => {
      const input = document.getElementById(`gsf-${key}`);
      const out = document.getElementById(`gsf-val-${key}`);
      if (input) input.value = state[key];
      if (out) out.textContent = label;
    });

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  // সেটিংস প্যানেলের ভেতর স্লাইডার তৈরি ও যুক্ত করা
  function mountTypographyControls() {
    const container = document.getElementById('font-controls-slot');
    if (!container) return;

    container.innerHTML = `
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-rond"><span>Font Roundness (ROND)</span><b id="gsf-val-rond">100%</b></label>
        <input id="gsf-rond" type="range" min="0" max="100" step="1" value="${state.rond}">
      </div>
      <div class="ctl-row">
        <label class="ctl-label" for="gsf-size"><span>Font Size / Height</span><b id="gsf-val-size">16.5px</b></label>
        <input id="gsf-size" type="range" min="14" max="20" step="0.5" value="${state.size}">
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
      <button class="btn btn-tonal" id="gsf-reset" type="button" style="margin-top:6px">Reset Font Defaults</button>
    `;

    ['size', 'wght', 'rond', 'wdth', 'grad', 'slnt', 'rad'].forEach(key => {
      document.getElementById(`gsf-${key}`).addEventListener('input', e => {
        state[key] = parseFloat(e.target.value);
        applyTypography();
      });
    });

    document.getElementById('gsf-reset').addEventListener('click', () => {
      state = { ...DEFAULTS };
      applyTypography();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    mountTypographyControls();
    applyTypography();
  });
})();
