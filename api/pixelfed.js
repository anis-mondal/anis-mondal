module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=3600');
  const acct = 'anismondal';
  const hdrs = { 'User-Agent': 'AnisMondalPortfolio/1.0 (+https://anis-mondal.vercel.app)', 'Accept': 'application/json' };
  const photos = [];

  try {
    let accId = null;
    const look = await fetch(`https://pixelfed.social/api/v1/accounts/lookup?acct=${acct}`, { headers: hdrs });
    if (look.ok) {
      const d = await look.json();
      if (d && d.id) accId = d.id;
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
      const st = await fetch(`https://pixelfed.social/api/v1/accounts/${accId}/statuses?only_media=true&limit=20`, { headers: hdrs });
      if (st.ok) {
        const posts = await st.json();
        if (Array.isArray(posts)) {
          const ranked = posts
            .map((p) => {
              const att = Array.isArray(p.media_attachments)
                ? p.media_attachments.find((m) => m && (m.type === 'image' || !m.type) && (m.preview_url || m.url))
                : null;
              if (!att) return null;
              const likes = Number(p.favourites_count || 0);
              const score = likes * 2 + Number(p.reblogs_count || 0) + Number(p.replies_count || 0);
              return {
                img: att.url || att.preview_url,
                thumb: att.preview_url || att.url,
                url: p.url || `https://pixelfed.social/${acct}`,
                alt: String(att.description || '').slice(0, 120) || 'Pixelfed photo',
                likes,
                score
              };
            })
            .filter(Boolean)
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);
          ranked.forEach(({ img, thumb, url, alt, likes }) => photos.push({ img, thumb, url, alt, likes }));
        }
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
        for (let i = 0; i < entries.length && photos.length < 5; i++) {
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
