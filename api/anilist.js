module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
  const rawUser = String((req.query && req.query.user) || 'lee200').trim();
  const user = /^[a-zA-Z0-9_-]{1,40}$/.test(rawUser) ? rawUser : 'lee200';

  const query = `query ($name: String) {
    User(name: $name) {
      name
      statistics {
        anime {
          count
          minutesWatched
          meanScore
          statuses { status count }
          genres { genre count meanScore }
        }
      }
    }
  }`;

  try {
    const r = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'AnisMondalPortfolio/1.0 (+https://anis-mondal.vercel.app)'
      },
      body: JSON.stringify({ query, variables: { name: user } })
    });
    if (!r.ok) return res.status(200).json({ ok: false, user });
    const json = await r.json();
    const u = json && json.data && json.data.User;
    const anime = u && u.statistics && u.statistics.anime;
    if (!anime) return res.status(200).json({ ok: false, user });

    const stMap = { COMPLETED: 0, PLANNING: 0, CURRENT: 0, DROPPED: 0 };
    (anime.statuses || []).forEach((s) => {
      if (s && s.status && Object.prototype.hasOwnProperty.call(stMap, s.status)) {
        stMap[s.status] = Number(s.count || 0);
      }
    });
    const genres = (anime.genres || [])
      .filter((g) => g && g.genre && Number(g.count || 0) > 0)
      .sort((a, b) => Number(b.count) - Number(a.count))
      .slice(0, 8)
      .map((g) => ({
        name: String(g.genre),
        count: Number(g.count || 0),
        score: Number(g.meanScore || 0)
      }));

    return res.status(200).json({
      ok: true,
      user: u.name || user,
      total: Number(anime.count || 0),
      meanScore: Number(anime.meanScore || 0),
      statuses: {
        completed: stMap.COMPLETED,
        planning: stMap.PLANNING,
        watching: stMap.CURRENT,
        dropped: stMap.DROPPED
      },
      genres
    });
  } catch (_) {
    return res.status(200).json({ ok: false, user });
  }
};
