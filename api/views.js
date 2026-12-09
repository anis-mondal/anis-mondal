module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  const token = process.env.GOATCOUNTER_TOKEN;
  if (!token) {
    return res.status(200).json({ total: null, mode: "public-fallback" });
  }

  try {
    // Round end time up to the next full hour as recommended by GoatCounter API
    const nextHourMs = Math.ceil((Date.now() + 3600 * 1000) / (3600 * 1000)) * (3600 * 1000);
    const end = new Date(nextHourMs).toISOString().replace(/\.\d{3}Z$/, "Z");
    const apiUrl = `https://anis-mondal.goatcounter.com/api/v0/stats/total?start=2020-01-01T00:00:00Z&end=${encodeURIComponent(end)}`;

    const gcRes = await fetch(apiUrl, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });

    if (!gcRes.ok) {
      return res.status(200).json({ total: null, mode: "public-fallback" });
    }

    const data = await gcRes.json();
    const total = typeof data.total === "number" ? data.total : null;
    return res.status(200).json({ total, mode: "realtime" });
  } catch {
    return res.status(200).json({ total: null, mode: "public-fallback" });
  }
};
