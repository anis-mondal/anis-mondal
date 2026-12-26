module.exports = async (req, res) => {
  const DEFAULT_ID = 8395618;
  const rawId = req.query && req.query.id ? Number(req.query.id) : DEFAULT_ID;
  const userId = Number.isInteger(rawId) && rawId > 0 ? rawId : DEFAULT_ID;
  const isGo = !!(req.query && req.query.go);

  const query = isGo
    ? `query ($id: Int) { User(id: $id) { id name siteUrl } }`
    : `query ($id: Int) {
        User(id: $id) {
          id
          name
          siteUrl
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
      body: JSON.stringify({ query, variables: { id: userId } })
    });
    const json = r.ok ? await r.json() : null;
    const u = json && json.data && json.data.User;

    if (isGo) {
      const dest = (u && u.name) ? `https://anilist.co/user/${encodeURIComponent(u.name)}/` : ((u && u.siteUrl) || `https://anilist.co/user/${userId}/`);
      res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
      res.writeHead(302, { Location: dest });
      return res.end();
    }

    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
    const anime = u && u.statistics && u.statistics.anime;
    if (!anime) return res.status(200).json({ ok: false, id: userId });

    const stMap = { COMPLETED: 0, PLANNING: 0, CURRENT: 0, DROPPED: 0, PAUSED: 0, REPEATING: 0 };
    (anime.statuses || []).forEach((s) => {
      if (s && s.status && Object.prototype.hasOwnProperty.call(stMap, s.status)) {
        stMap[s.status] = Number(s.count || 0);
      }
    });
    const genres = (anime.genres || [])
      .filter((g) => g && g.genre && Number(g.count || 0) > 0)
      .sort((a, b) => Number(b.count) - Number(a.count))
      .slice(0, 20)
      .map((g) => ({
        name: String(g.genre),
        count: Number(g.count || 0),
        score: Number(g.meanScore || 0)
      }));

    return res.status(200).json({
      ok: true,
      id: u.id || userId,
      user: u.name || '',
      siteUrl: (u && u.name) ? `https://anilist.co/user/${encodeURIComponent(u.name)}/` : (u.siteUrl || `https://anilist.co/user/${userId}/`),
      total: Number(anime.count || 0),
      meanScore: Number(anime.meanScore || 0),
      statuses: {
        completed: stMap.COMPLETED,
        planning: stMap.PLANNING,
        watching: stMap.CURRENT,
        dropped: stMap.DROPPED,
        paused: stMap.PAUSED,
        rewatching: stMap.REPEATING
      },
      genres
    });
  } catch (_) {
    if (isGo) {
      res.writeHead(302, { Location: `https://anilist.co/user/${userId}/` });
      return res.end();
    }
    return res.status(200).json({ ok: false, id: userId });
  }
};
