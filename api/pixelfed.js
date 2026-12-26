module.exports = async (req, res) => {
  const ACCOUNT_ID = '1022790782139052103';
  const FALLBACK_ACCT = 'anismondal';
  const isGo = !!(req.query && req.query.go);
  const hdrs = { 'User-Agent': 'AnisMondalPortfolio/1.0 (+https://anis-mondal.vercel.app)', 'Accept': 'application/json' };

  let accId = ACCOUNT_ID && /^\d+$/.test(ACCOUNT_ID) ? ACCOUNT_ID : null;
  let profileUrl = `https://pixelfed.social/${FALLBACK_ACCT}`;
  let username = FALLBACK_ACCT;

  try {
    if (accId) {
      const accRes = await fetch(`https://pixelfed.social/api/v1/accounts/${accId}`, { headers: hdrs });
      if (accRes.ok) {
        const d = await accRes.json();
        if (d && d.url) profileUrl = d.url;
        if (d && d.username) username = d.username;
      }
    } else {
      const look = await fetch(`https://pixelfed.social/api/v1/accounts/lookup?acct=${FALLBACK_ACCT}`, { headers: hdrs });
      if (look.ok) {
        const d = await look.json();
        if (d && d.id) accId = String(d.id);
        if (d && d.url) profileUrl = d.url;
        if (d && d.username) username = d.username;
      }
    }
  } catch (_) {}

  if (isGo) {
    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
    res.writeHead(302, { Location: profileUrl });
    return res.end();
  }

  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
  const photos = [];

  try {
    if (accId) {
      let posts = null;
      const stUrls = [
        `https://pixelfed.social/api/v1/accounts/${accId}/statuses?only_media=true&limit=40`,
        `https://pixelfed.social/api/v1/accounts/${accId}/statuses?limit=40`
      ];
      for (const su of stUrls) {
        const st = await fetch(su, { headers: hdrs });
        if (st.ok) {
          const data = await st.json();
          if (Array.isArray(data) && data.length) { posts = data; break; }
        }
      }
      if (posts) {
        const ranked = posts
          .map((p, idx) => {
            const att = Array.isArray(p.media_attachments)
              ? p.media_attachments.find((m) => m && (!m.type || m.type === 'image') && (m.preview_url || m.url))
              : null;
            if (!att) return null;
            const likes = Number(p.favourites_count ?? p.likes_count ?? 0) || 0;
            const boosts = Number(p.reblogs_count ?? p.shares_count ?? 0) || 0;
            const replies = Number(p.replies_count ?? p.comments_count ?? 0) || 0;
            const score = likes * 3 + boosts * 2 + replies;
            return {
              img: att.url || att.preview_url,
              thumb: att.preview_url || att.url,
              url: p.url || profileUrl,
              alt: String(att.description || '').slice(0, 120) || 'Pixelfed photo',
              likes, score, idx
            };
          })
          .filter(Boolean)
          .sort((a, b) => (b.score - a.score) || (b.likes - a.likes) || (a.idx - b.idx))
          .slice(0, 10);
        ranked.forEach(({ img, thumb, url, alt, likes }) => photos.push({ img, thumb, url, alt, likes }));
      }
    }
  } catch (_) {}

  if (!photos.length) {
    try {
      const atom = await fetch(`https://pixelfed.social/users/${username}.atom`, {
        headers: { 'User-Agent': hdrs['User-Agent'], 'Accept': 'application/atom+xml, application/xml, text/xml' }
      });
      if (atom.ok) {
        const xml = await atom.text();
        const entries = xml.match(/<entry[\s\S]*?<\/entry>/gi) || [];
        for (let i = 0; i < entries.length && photos.length < 10; i++) {
          const en = entries[i];
          const linkM = en.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i);
          const encM = en.match(/<link[^>]*rel=["']enclosure["'][^>]*href=["']([^"']+)["']/i)
            || en.match(/<media:content[^>]*url=["']([^"']+)["']/i)
            || en.match(/<img[^>]*src=["']([^"']+)["']/i);
          if (encM && encM[1]) {
            const img = encM[1].replace(/&amp;/g, '&');
            photos.push({
              img, thumb: img,
              url: (linkM && linkM[1]) ? linkM[1].replace(/&amp;/g, '&') : profileUrl,
              alt: 'Pixelfed photo',
              likes: 0
            });
          }
        }
      }
    } catch (_) {}
  }

  return res.status(200).json({ ok: photos.length > 0, accountId: accId || '', username, profileUrl, photos });
};
