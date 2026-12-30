import { useMemo, useState } from 'react'
import { ArrowLeftRight, Clock3, Globe2, Plane, RotateCcw, Sparkles } from 'lucide-react'

type City = { name: string; country: string; zone: string; code: string }
const cities: City[] = [
  { name: 'Bengaluru', country: 'India', zone: 'Asia/Kolkata', code: 'BLR' },
  { name: 'Mumbai', country: 'India', zone: 'Asia/Kolkata', code: 'BOM' },
  { name: 'New Delhi', country: 'India', zone: 'Asia/Kolkata', code: 'DEL' },
  { name: 'Dubai', country: 'United Arab Emirates', zone: 'Asia/Dubai', code: 'DXB' },
  { name: 'Singapore', country: 'Singapore', zone: 'Asia/Singapore', code: 'SIN' },
  { name: 'Bangkok', country: 'Thailand', zone: 'Asia/Bangkok', code: 'BKK' },
  { name: 'Tokyo', country: 'Japan', zone: 'Asia/Tokyo', code: 'HND' },
  { name: 'Hong Kong', country: 'Hong Kong', zone: 'Asia/Hong_Kong', code: 'HKG' },
  { name: 'Seoul', country: 'South Korea', zone: 'Asia/Seoul', code: 'ICN' },
  { name: 'London', country: 'United Kingdom', zone: 'Europe/London', code: 'LHR' },
  { name: 'Paris', country: 'France', zone: 'Europe/Paris', code: 'CDG' },
  { name: 'Berlin', country: 'Germany', zone: 'Europe/Berlin', code: 'BER' },
  { name: 'Amsterdam', country: 'Netherlands', zone: 'Europe/Amsterdam', code: 'AMS' },
  { name: 'Istanbul', country: 'Türkiye', zone: 'Europe/Istanbul', code: 'IST' },
  { name: 'New York', country: 'United States', zone: 'America/New_York', code: 'JFK' },
  { name: 'Chicago', country: 'United States', zone: 'America/Chicago', code: 'ORD' },
  { name: 'Los Angeles', country: 'United States', zone: 'America/Los_Angeles', code: 'LAX' },
  { name: 'San Francisco', country: 'United States', zone: 'America/Los_Angeles', code: 'SFO' },
  { name: 'Toronto', country: 'Canada', zone: 'America/Toronto', code: 'YYZ' },
  { name: 'Vancouver', country: 'Canada', zone: 'America/Vancouver', code: 'YVR' },
  { name: 'Sydney', country: 'Australia', zone: 'Australia/Sydney', code: 'SYD' },
  { name: 'Melbourne', country: 'Australia', zone: 'Australia/Melbourne', code: 'MEL' },
  { name: 'Auckland', country: 'New Zealand', zone: 'Pacific/Auckland', code: 'AKL' },
  { name: 'Johannesburg', country: 'South Africa', zone: 'Africa/Johannesburg', code: 'JNB' },
]
const pad = (n: number) => String(n).padStart(2, '0')
const localInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
function wallTimeToUtc(value: string, zone: string) {
  const [date, time] = value.split('T')
  const [y, m, d] = date.split('-').map(Number)
  const [h, min] = time.split(':').map(Number)
  const target = Date.UTC(y, m - 1, d, h, min)
  let guess = target
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' })
  for (let i = 0; i < 3; i++) {
    const p = Object.fromEntries(fmt.formatToParts(new Date(guess)).map(x => [x.type, x.value]))
    const represented = Date.UTC(Number(p.year), Number(p.month)-1, Number(p.day), Number(p.hour), Number(p.minute))
    guess += target - represented
  }
  return new Date(guess)
}
function offsetAt(date: Date, zone: string) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName:'shortOffset' }).formatToParts(date)
  return parts.find(p => p.type === 'timeZoneName')?.value.replace('GMT', 'UTC') ?? 'UTC'
}
function cityForZone(zone: string) {
  return cities.find(c => c.zone === zone) ?? { name: zone.split('/').pop()?.replaceAll('_',' ') ?? 'Local time', country:'', zone, code:'LOCAL' }
}
const initialZone = Intl.DateTimeFormat().resolvedOptions().timeZone
const initialCity = cityForZone(initialZone)
const dateLabel = (date: Date, zone: string) => new Intl.DateTimeFormat('en', { timeZone:zone, weekday:'short', month:'short', day:'numeric', year:'numeric' }).format(date)
const timeLabel = (date: Date, zone: string, format: '12'|'24') => new Intl.DateTimeFormat('en', { timeZone:zone, hour:'2-digit', minute:'2-digit', hour12:format==='12' }).format(date)

export default function App() {
  const [from, setFrom] = useState<City>(initialCity)
  const [to, setTo] = useState<City>(cities.find(c => c.zone === 'Europe/London')!)
  const [value, setValue] = useState(localInput(new Date()))
  const [format, setFormat] = useState<'12'|'24'>('12')
  const [copied, setCopied] = useState(false)
  const result = useMemo(() => {
    try { return wallTimeToUtc(value, from.zone) } catch { return new Date() }
  }, [value, from.zone])
  const fromOffset = offsetAt(result, from.zone)
  const toOffset = offsetAt(result, to.zone)
  const diff = (instant: Date) => {
    const wallMinutes = (zone: string) => {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(instant)
      const p = Object.fromEntries(parts.map(x => [x.type, x.value]))
      return Date.UTC(Number(p.year), Number(p.month)-1, Number(p.day), Number(p.hour), Number(p.minute)) / 60000
    }
    return wallMinutes(to.zone) - wallMinutes(from.zone)
  }
  const minutes = diff(result)
  const difference = minutes === 0 ? 'Same time' : `${Math.abs(minutes)/60} hours ${minutes>0?'ahead':'behind'}`
  const swap = () => { setFrom(to); setTo(from) }
  const reset = () => { setFrom(initialCity); setTo(cities.find(c => c.zone === 'Europe/London')!); setValue(localInput(new Date())); setFormat('12') }
  const selectCity = (city: City, side: 'from'|'to') => side === 'from' ? setFrom(city) : setTo(city)
  const output = `${to.name}: ${dateLabel(result,to.zone)} · ${timeLabel(result,to.zone,format)} (${toOffset})`
  const copy = async () => { try { await navigator.clipboard.writeText(output); setCopied(true); window.setTimeout(()=>setCopied(false),1600) } catch { setCopied(false) } }
  return <main className="page">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Globe2 size={19}/></span><span>time<span className="brand-light">shift</span></span></a><div className="top-note"><span className="live-dot"/> Accurate worldwide time</div></header>
    <section className="hero"><div className="eyebrow"><Sparkles size={14}/> WORLD TIME CONVERTER</div><h1>Every time zone.<br/><span>One clear answer.</span></h1><p className="intro">Plan across cities without doing the timezone math. Pick a time, choose two places, and you're set.</p></section>
    <section className="converter" aria-label="Time zone converter">
      <div className="card-head"><div><div className="section-kicker">CONVERT LOCAL TIME</div><h2>Choose your cities</h2></div><button className="reset-btn" onClick={reset}><RotateCcw size={14}/> Reset</button></div>
      <div className="city-grid">
        <CityPicker title="FROM" city={from} onChange={c=>selectCity(c,'from')} />
        <button className="swap-btn" onClick={swap} aria-label="Swap cities"><ArrowLeftRight size={18}/></button>
        <CityPicker title="TO" city={to} onChange={c=>selectCity(c,'to')} />
      </div>
      <div className="date-row"><label className="date-field"><span className="field-label"><Clock3 size={14}/> DATE & TIME IN {from.name.toUpperCase()}</span><input type="datetime-local" value={value} onChange={e=>setValue(e.target.value)}/></label><div className="format-control"><span className="field-label">TIME FORMAT</span><div className="segmented"><button className={format==='12'?'active':''} onClick={()=>setFormat('12')}>12 hour</button><button className={format==='24'?'active':''} onClick={()=>setFormat('24')}>24 hour</button></div></div></div>
      <div className="result-panel"><div className="result-top"><span className="result-label"><span className="live-dot"/> CONVERTED LOCAL TIME</span><span className="result-zone">{to.code} · {toOffset}</span></div><div className="result-city">{to.name}<span>{to.country}</span></div><div className="result-time">{timeLabel(result,to.zone,format)}</div><div className="result-date">{dateLabel(result,to.zone,format)}</div><div className="result-bottom"><span><Plane size={15}/> {difference}</span><button onClick={copy}>{copied?'Copied!':'Copy result'}</button></div></div>
      <div className="offset-line"><span>{from.name} <b>{fromOffset}</b></span><span className="offset-dash"/><span>{to.name} <b>{toOffset}</b></span></div>
    </section>
    <footer><span>Built for clearer connections.</span><span>Time zone data powered by your device</span></footer>
  </main>
}
function CityPicker({title,city,onChange}:{title:string;city:City;onChange:(city:City)=>void}) {
  return <label className="city-picker"><span className="field-label">{title} CITY</span><div className="city-select"><span className="city-code">{city.code}</span><select value={city.zone} onChange={e=>onChange(cities.find(c=>c.zone===e.target.value)!)}>{!cities.some(c=>c.zone===city.zone)&&<option value={city.zone}>{city.name}</option>}{cities.map(c=><option key={c.zone} value={c.zone}>{c.name}, {c.country}</option>)}</select></div><span className="city-country">{city.country} · {city.zone}</span></label>
}
