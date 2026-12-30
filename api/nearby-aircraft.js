export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  res.setHeader('Pragma', 'no-cache')
  res.setHeader('Expires', '0')
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Method not allowed' }) }
  const lat=Number(req.query.lat), lon=Number(req.query.lon), radius=Number(req.query.radius||50)
  if(!Number.isFinite(lat)||lat < -90||lat > 90||!Number.isFinite(lon)||lon < -180||lon > 180||!Number.isFinite(radius)||radius < 1||radius > 100)
    return res.status(400).json({error:'Provide valid coordinates and a radius between 1 and 100 nautical miles.'})
  const upstream=`https://api.adsb.lol/v2/point/${lat}/${lon}/${Math.round(radius)}`
  try {
    const response=await fetch(upstream,{headers:{'User-Agent':'TimeShift Flight Deck (https://time-convertor-ten.vercel.app)'},signal:AbortSignal.timeout(12000)})
    if(response.status===429){res.setHeader('Retry-After',response.headers.get('Retry-After')||'3600');return res.status(429).json({error:'The free aircraft-data request limit has been reached. Please try again later.'})}
    if(!response.ok)return res.status(502).json({error:`Aircraft data provider returned ${response.status}.`})
    const payload=await response.json()
    const aircraft=Array.isArray(payload.ac)?payload.ac:(Array.isArray(payload.aircraft)?payload.aircraft:[])
    return res.status(200).json({aircraft,total:payload.total??aircraft.length,now:payload.now??null,providerMessage:payload.msg??null,providerAircraftField:Array.isArray(payload.ac)?'ac':Array.isArray(payload.aircraft)?'aircraft':'missing'})
  } catch { return res.status(502).json({error:'Unable to reach the aircraft-data provider. Please try again shortly.'}) }
}