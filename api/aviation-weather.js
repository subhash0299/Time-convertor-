type WeatherProduct = 'metar' | 'taf'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=180, stale-while-revalidate=120')
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const product = String(req.query.product || '')
  const ids = String(req.query.ids || '').toUpperCase().split(',').filter(Boolean)
  if (!['metar', 'taf'].includes(product)) {
    return res.status(400).json({ error: 'Choose a supported weather product.' })
  }
  if (!ids.length || ids.length > 2 || ids.some(id => !/^[A-Z0-9]{4}$/.test(id))) {
    return res.status(400).json({ error: 'Provide one or two valid four-character ICAO station identifiers.' })
  }

  const upstream = new URL(`https://aviationweather.gov/api/data/${product}`)
  upstream.searchParams.set('ids', ids.join(','))
  upstream.searchParams.set('format', 'json')

  try {
    const response = await fetch(upstream, {
      headers: { 'User-Agent': 'TimeShift Flight Deck (https://time-convertor-ten.vercel.app)' },
      signal: AbortSignal.timeout(12000)
    })
    if (response.status === 204) return res.status(200).json({ data: [] })
    if (!response.ok) {
      return res.status(502).json({ error: `Aviation weather provider returned ${response.status}.` })
    }
    const data = await response.json()
    return res.status(200).json({ data: Array.isArray(data) ? data : [] })
  } catch {
    return res.status(502).json({ error: 'Unable to reach the aviation weather provider. Please try again shortly.' })
  }
}
