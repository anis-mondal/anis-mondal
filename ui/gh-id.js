(() => {
  const GH_ID = 285584881;
  const LEGACY = 'anis-mondal';
  const CACHE_KEY = 'gh-id-profile-v1';
  const CACHE_TTL = 30 * 60 * 1000;

  let cached = null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const obj = JSON.parse(raw);
      if (obj && obj.login && (!obj.id || Number(obj.id) === GH_ID)) cached = obj;
    }
  } catch (_) {}

  let currentLogin = (cached && cached.login) || LEGACY;
  let currentUrl = (cached && cached.html_url) || ('https://github.com/' + currentLogin);
  let resolveP = null;

  const origFetch = window.fetch ? window.fetch.bind(window) : null;

  function applyDomIdentity(login, htmlUrl) {
    if (!login || !document.body) return;
    const oldRe = new RegExp('https?://github\\.com/' + LEGACY + '(?=/|$|\\?|#)', 'i');
    document.querySelectorAll('a[href]').forEach((a) => {
      const h = a.getAttribute('href') || '';
      if (h === '/api/github-insights?go=1') {
        a.setAttribute('href', htmlUrl);
      } else if (oldRe.test(h) && login.toLowerCase() !== LEGACY) {
        a.setAttribute('href', h.replace(oldRe, htmlUrl));
      }
    });
    if (login.toLowerCase() !== LEGACY) {
      document.querySelectorAll('dd, span, a, p').forEach((el) => {
        if (el.childNodes.length === 1 && el.firstChild.nodeType === 3 && el.textContent.trim() === '@' + LEGACY) {
          el.textContent = '@' + login;
        }
      });
    }
  }

  function saveProfile(login, htmlUrl) {
    if (!login) return;
    currentLogin = login;
    currentUrl = htmlUrl || ('https://github.com/' + login);
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ id: GH_ID, login: currentLogin, html_url: currentUrl, ts: Date.now() }));
    } catch (_) {}
    if (document.readyState !== 'loading') applyDomIdentity(currentLogin, currentUrl);
  }

  function resolveProfile(force) {
    if (!origFetch) return Promise.resolve(currentLogin);
    if (!force && cached && (Date.now() - cached.ts) < CACHE_TTL) return Promise.resolve(currentLogin);
    if (!resolveP || force) {
      resolveP = origFetch('/api/github-insights?profile=1')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .then((d) => {
          if (d && d.login) return d;
          return origFetch('https://api.github.com/user/' + GH_ID)
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null);
        })
        .then((d) => {
          if (d && d.login) saveProfile(d.login, d.html_url);
          return currentLogin;
        });
    }
    return resolveP;
  }

  if (origFetch) {
    const ghUserRe = new RegExp('(https://api\\.github\\.com/users/)' + LEGACY + '(?=/|\\?|$)', 'i');
    const ghSearchRe = new RegExp('(author(?::|%3A))' + LEGACY + '(?=\\+|%20|\\s|&|$)', 'gi');
    const rewriteUrl = (u, login) => {
      if (!u || login.toLowerCase() === LEGACY) return u;
      return u.replace(ghUserRe, '$1' + login).replace(ghSearchRe, '$1' + login);
    };

    window.fetch = function (input, init) {
      const urlStr = typeof input === 'string' ? input : (input && typeof input.url === 'string' ? input.url : '');
      const matchesLegacy = urlStr && (ghUserRe.test(urlStr) || (urlStr.indexOf('api.github.com/search/') !== -1 && ghSearchRe.test(urlStr)));
      if (!matchesLegacy) return origFetch(input, init);

      const firstUrl = rewriteUrl(urlStr, currentLogin);
      const firstInput = (typeof input === 'string') ? firstUrl : (firstUrl !== urlStr ? new Request(firstUrl, input) : input);
      return origFetch(firstInput, init).then((res) => {
        if (res && res.status === 404) {
          return resolveProfile(true).then((freshLogin) => {
            const retryUrl = rewriteUrl(urlStr, freshLogin);
            if (!retryUrl || retryUrl === firstUrl) return res;
            const retryInput = (typeof input === 'string') ? retryUrl : new Request(retryUrl, input);
            return origFetch(retryInput, init);
          });
        }
        return res;
      });
    };
  }

  const boot = () => {
    applyDomIdentity(currentLogin, currentUrl);
    setTimeout(() => resolveProfile(false), 350);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
