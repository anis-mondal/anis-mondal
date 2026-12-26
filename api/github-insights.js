export default async function handler(req, res) {
  const USER_ID = 285584881;
  const FALLBACK_USER = 'anis-mondal';
  let USER = FALLBACK_USER;
  const TOKEN = (process.env.GITHUB_TOKEN || '').trim();
  const ghHeaders = {
    'User-Agent': 'anis-mondal-portfolio',
    'Accept': 'application/vnd.github+json',
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {})
  };

  const getJson = async (url, opts = {}) => {
    const sig = typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(5500) : undefined;
    const r = await fetch(url, { headers: ghHeaders, signal: sig, ...opts });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  };

  const resolveUser = () => getJson(`https://api.github.com/user/${USER_ID}`).catch(() => getJson(`https://api.github.com/users/${FALLBACK_USER}`));
  if (req.query && (req.query.go || req.query.profile)) {
    let u = null;
    try { u = await resolveUser(); } catch (_) {}
    const login = (u && u.login) || FALLBACK_USER;
    const htmlUrl = (u && u.html_url) || `https://github.com/${login}`;
    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
    if (req.query.go) {
      res.writeHead(302, { Location: htmlUrl });
      return res.end();
    }
    return res.status(200).json({ ok: true, id: (u && u.id) || USER_ID, login, html_url: htmlUrl });
  }
  try {
    const user = await resolveUser();
    USER = (user && user.login) ? user.login : FALLBACK_USER;
    const [rawRepos, prData, issueData] = await Promise.all([
      getJson(`https://api.github.com/users/${USER}/repos?type=public&sort=updated&per_page=100`),
      getJson(`https://api.github.com/search/issues?per_page=1&q=${encodeURIComponent(`author:${USER} is:pr is:public`)}`).catch(() => ({ total_count: 0 })),
      getJson(`https://api.github.com/search/issues?per_page=1&q=${encodeURIComponent(`author:${USER} is:issue -is:pr is:public`)}`).catch(() => ({ total_count: 0 }))
    ]);

    const repos = (Array.isArray(rawRepos) ? rawRepos : []).filter(r => !r.private);
    const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
    const public_repos = user.public_repos || repos.length;
    const pull_requests = prData.total_count || 0;
    const issues_opened = issueData.total_count || 0;

    const langBytes = {};
    const nonForks = repos.filter(r => !r.fork);
    await Promise.all(nonForks.map(async (r) => {
      try {
        if (r.languages_url) {
          const ld = await getJson(r.languages_url);
          for (const [k, v] of Object.entries(ld)) langBytes[k] = (langBytes[k] || 0) + (Number(v) || 0);
          return;
        }
      } catch {}
      if (r.language) langBytes[r.language] = (langBytes[r.language] || 0) + Math.max(1, r.size || 1);
    }));

    const totB = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
    const sortedLangs = Object.entries(langBytes).sort((a, b) => b[1] - a[1]);
    const top_languages = sortedLangs.slice(0, 5).map(([name, bytes]) => ({
      name, bytes, pct: Math.round((bytes * 1000) / totB) / 10
    }));

    const todayIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const todayY = +todayIso.slice(0, 4);
    const createdIso = (user.created_at || `${todayY - 1}-01-01`).slice(0, 10);
    const startY = Math.max(todayY - 4, +createdIso.slice(0, 4));

    const dailyMap = {};
    const years = [];
    for (let y = startY; y <= todayY; y++) years.push(y);

    await Promise.all(years.map(async (yr) => {
      const from = yr === startY && createdIso > `${yr}-01-01` ? createdIso : `${yr}-01-01`;
      const to = yr === todayY ? todayIso : `${yr}-12-31`;
      try {
        const r = await fetch(`https://github.com/users/${USER}/contributions?from=${from}&to=${to}`, {
          headers: { 'User-Agent': 'anis-mondal-portfolio', 'Accept': 'text/html' }
        });
        if (!r.ok) return;
        const h = await r.text();
        const tips = {};
        for (const m of h.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi)) {
          const cm = m[2].match(/(\d[\d,]*)\s+contribution/i);
          tips[m[1]] = cm ? parseInt(cm[1].replace(/,/g, ''), 10) : 0;
        }
        for (const m of h.matchAll(/<td\b([^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*)>/gi)) {
          const attrs = m[1], ds = m[2];
          if (ds > todayIso) continue;
          const lm = attrs.match(/\bdata-level="(\d)"/);
          const im = attrs.match(/\bid="([^"]+)"/);
          const lv = lm ? +lm[1] : 0;
          const cnt = im && tips[im[1]] !== undefined ? tips[im[1]] : 0;
          dailyMap[ds] = { date: ds, count: cnt || lv, level: lv };
        }
      } catch {}
    }));

    const keys = Object.keys(dailyMap).sort();
    const daily_contributions = [];
    if (keys.length) {
      const cur = new Date(keys[0] + 'T00:00:00Z');
      const end = new Date(todayIso + 'T00:00:00Z');
      while (cur <= end) {
        const iso = cur.toISOString().slice(0, 10);
        daily_contributions.push(dailyMap[iso] || { date: iso, count: 0, level: 0 });
        cur.setUTCDate(cur.getUTCDate() + 1);
      }
    }

    const total_contributions = daily_contributions.reduce((a, x) => a + x.count, 0);
    const active_days = daily_contributions.filter(x => x.count > 0).length;
    let longest_streak = 0, run = 0;
    for (const x of daily_contributions) {
      run = x.count > 0 ? run + 1 : 0;
      if (run > longest_streak) longest_streak = run;
    }
    let current_streak = 0, idx = daily_contributions.length - 1;
    if (idx >= 0 && daily_contributions[idx].count === 0) idx--;
    while (idx >= 0 && daily_contributions[idx].count > 0) { current_streak++; idx--; }

    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
    res.status(200).json({
      generated_at: new Date().toISOString(),
      user: USER, stars, public_repos, pull_requests, issues_opened,
      total_languages: sortedLangs.length, top_languages,
      total_contributions, active_days, current_streak, longest_streak,
      daily_contributions
    });
  } catch {
    res.status(500).json({ error: 'Failed to fetch live GitHub insights' });
  }
}
