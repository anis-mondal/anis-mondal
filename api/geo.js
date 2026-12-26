module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('Vary', 'x-vercel-ip-country, x-vercel-ip-country-region');
  const country = String(req.headers['x-vercel-ip-country'] || '').trim().toUpperCase();
  const region = String(req.headers['x-vercel-ip-country-region'] || '').trim().toUpperCase();
  return res.status(200).json({ country, region });
}
