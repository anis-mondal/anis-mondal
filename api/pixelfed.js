module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
  const acct = 'anismondal';
  const hdrs = { 'User-Agent': 'AnisMondalPortfolio/1.0 (+https://anis-mondal.vercel.app)', 'Accept': 'application/json' };
  const photos = [];

  try {
    let accId = null;
    const lookUrls = [
      `https://pixelfed.social/api/v1/accounts/lookup?acct=${acct}`,
      `https://pixelfed.social/api/pixelfed/v1/accounts/lookup?username=${acct}`
    ];
    for (const lu of lookUrls) {
      if (accId) break;
      const r = await fetch(lu, { headers: hdrs });
      if (r.ok) {
        const d = await r.json();
        if (d && d.id) accId = d.id;
      }
    }
    if (!accId) {
      const srch = await fetch(`https://pixelfed.social/api/v1/accounts/search?q=${acct}&limit=5`, { headers: hdrs });
      if (srch.ok) {
        const list = await srch.json();
        const hit = Array.isArray(list) && list.find((a) => String(a.username || '').toLowerCase() === acct);
        if (hit && hit.id) accId = hit.id;
      }
    }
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
              url: p.url || `https://pixelfed.social/${acct}`,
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
      const atom = await fetch(`https://pixelfed.social/users/${acct}.atom`, {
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
              url: (linkM && linkM[1]) ? linkM[1].replace(/&amp;/g, '&') : `https://pixelfed.social/${acct}`,
              alt: 'Pixelfed photo',
              likes: 0
            });
          }
        }
      }
    } catch (_) {}
  }

  return res.status(200).json({ ok: photos.length > 0, photos });
};
