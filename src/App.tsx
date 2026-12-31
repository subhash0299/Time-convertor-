import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import tzLookup from 'tz-lookup'
import { cityCoordinates } from './data/cityCoordinates'
import { ArrowLeftRight, Clock3, Globe2, Plane, RotateCcw, Search, Sparkles, X, Plus, Trash2, Star, MapPin, Route, CloudSun, Radio, CalendarDays, ArrowUpRight, UserRound, LogIn, LogOut, Info, Pencil, KeyRound, ShieldAlert } from 'lucide-react'

type City = { name: string; country: string; zone: string; code: string }
const cities: City[] = [
  ['Atlanta','United States','America/New_York','ATL'],['Auckland','New Zealand','Pacific/Auckland','AKL'],['Bangkok','Thailand','Asia/Bangkok','BKK'],['Barcelona','Spain','Europe/Madrid','BCN'],['Beijing','China','Asia/Shanghai','PEK'],['Berlin','Germany','Europe/Berlin','BER'],['Boston','United States','America/New_York','BOS'],['Brisbane','Australia','Australia/Brisbane','BNE'],['Brussels','Belgium','Europe/Brussels','BRU'],['Buenos Aires','Argentina','America/Argentina/Buenos_Aires','EZE'],['Cairo','Egypt','Africa/Cairo','CAI'],['Cape Town','South Africa','Africa/Johannesburg','CPT'],['Chicago','United States','America/Chicago','ORD'],['Copenhagen','Denmark','Europe/Copenhagen','CPH'],['Dallas','United States','America/Chicago','DFW'],['Delhi','India','Asia/Kolkata','DEL'],['Denver','United States','America/Denver','DEN'],['Doha','Qatar','Asia/Qatar','DOH'],['Dubai','United Arab Emirates','Asia/Dubai','DXB'],['Dublin','Ireland','Europe/Dublin','DUB'],['Frankfurt','Germany','Europe/Berlin','FRA'],['Hanoi','Vietnam','Asia/Ho_Chi_Minh','HAN'],['Helsinki','Finland','Europe/Helsinki','HEL'],['Ho Chi Minh City','Vietnam','Asia/Ho_Chi_Minh','SGN'],['Hong Kong','Hong Kong','Asia/Hong_Kong','HKG'],['Honolulu','United States','Pacific/Honolulu','HNL'],['Istanbul','Türkiye','Europe/Istanbul','IST'],['Jakarta','Indonesia','Asia/Jakarta','CGK'],['Jeddah','Saudi Arabia','Asia/Riyadh','JED'],['Johannesburg','South Africa','Africa/Johannesburg','JNB'],['Karachi','Pakistan','Asia/Karachi','KHI'],['Kathmandu','Nepal','Asia/Kathmandu','KTM'],['Kuala Lumpur','Malaysia','Asia/Kuala_Lumpur','KUL'],['Lagos','Nigeria','Africa/Lagos','LOS'],['Lima','Peru','America/Lima','LIM'],['Lisbon','Portugal','Europe/Lisbon','LIS'],['London','United Kingdom','Europe/London','LHR'],['Los Angeles','United States','America/Los_Angeles','LAX'],['Madrid','Spain','Europe/Madrid','MAD'],['Manila','Philippines','Asia/Manila','MNL'],['Melbourne','Australia','Australia/Melbourne','MEL'],['Mexico City','Mexico','America/Mexico_City','MEX'],['Miami','United States','America/New_York','MIA'],['Milan','Italy','Europe/Rome','MXP'],['Montreal','Canada','America/Toronto','YUL'],['Moscow','Russia','Europe/Moscow','SVO'],['Mumbai','India','Asia/Kolkata','BOM'],['Munich','Germany','Europe/Berlin','MUC'],['Nairobi','Kenya','Africa/Nairobi','NBO'],['New York','United States','America/New_York','JFK'],['Osaka','Japan','Asia/Tokyo','KIX'],['Oslo','Norway','Europe/Oslo','OSL'],['Paris','France','Europe/Paris','CDG'],['Perth','Australia','Australia/Perth','PER'],['Prague','Czechia','Europe/Prague','PRG'],['Reykjavik','Iceland','Atlantic/Reykjavik','KEF'],['Rio de Janeiro','Brazil','America/Sao_Paulo','GIG'],['Rome','Italy','Europe/Rome','FCO'],['San Francisco','United States','America/Los_Angeles','SFO'],['Santiago','Chile','America/Santiago','SCL'],['Sao Paulo','Brazil','America/Sao_Paulo','GRU'],['Seoul','South Korea','Asia/Seoul','ICN'],['Shanghai','China','Asia/Shanghai','PVG'],['Singapore','Singapore','Asia/Singapore','SIN'],['Stockholm','Sweden','Europe/Stockholm','ARN'],['Sydney','Australia','Australia/Sydney','SYD'],['Taipei','Taiwan','Asia/Taipei','TPE'],['Tel Aviv','Israel','Asia/Jerusalem','TLV'],['Tokyo','Japan','Asia/Tokyo','HND'],['Toronto','Canada','America/Toronto','YYZ'],['Vancouver','Canada','America/Vancouver','YVR'],['Vienna','Austria','Europe/Vienna','VIE'],['Warsaw','Poland','Europe/Warsaw','WAW'],['Washington, D.C.','United States','America/New_York','IAD'],['Zurich','Switzerland','Europe/Zurich','ZRH'],
['Abu Dhabi','United Arab Emirates','Asia/Dubai','AUH'],['Accra','Ghana','Africa/Accra','ACC'],['Addis Ababa','Ethiopia','Africa/Addis_Ababa','ADD'],['Adelaide','Australia','Australia/Adelaide','ADL'],['Algiers','Algeria','Africa/Algiers','ALG'],['Amman','Jordan','Asia/Amman','AMM'],['Anchorage','United States','America/Anchorage','ANC'],['Antananarivo','Madagascar','Indian/Antananarivo','TNR'],['Athens','Greece','Europe/Athens','ATH'],['Baghdad','Iraq','Asia/Baghdad','BGW'],['Baku','Azerbaijan','Asia/Baku','GYD'],['Bali (Denpasar)','Indonesia','Asia/Makassar','DPS'],['Baltimore','United States','America/New_York','BWI'],['Bandar Seri Begawan','Brunei','Asia/Brunei','BWN'],['Bangalore','India','Asia/Kolkata','BLR'],['Bangalore','India','Asia/Kolkata','BLR'],['Basel','Switzerland','Europe/Zurich','BSL'],['Belfast','United Kingdom','Europe/London','BFS'],['Belgrade','Serbia','Europe/Belgrade','BEG'],['Bergen','Norway','Europe/Oslo','BGO'],['Birmingham','United Kingdom','Europe/London','BHX'],['Bogota','Colombia','America/Bogota','BOG'],['Bordeaux','France','Europe/Paris','BOD'],['Brasilia','Brazil','America/Sao_Paulo','BSB'],['Bristol','United Kingdom','Europe/London','BRS'],['Budapest','Hungary','Europe/Budapest','BUD'],['Cebu','Philippines','Asia/Manila','CEB'],['Chennai','India','Asia/Kolkata','MAA'],['Chengdu','China','Asia/Shanghai','CTU'],['Colombo','Sri Lanka','Asia/Colombo','CMB'],['Cologne','Germany','Europe/Berlin','CGN'],['Dar es Salaam','Tanzania','Africa/Dar_es_Salaam','DAR'],['Dakar','Senegal','Africa/Dakar','DSS'],['Dammam','Saudi Arabia','Asia/Riyadh','DMM'],['Dhaka','Bangladesh','Asia/Dhaka','DAC'],['Doha','Qatar','Asia/Qatar','DOH'],['Durban','South Africa','Africa/Johannesburg','DUR'],['Edinburgh','United Kingdom','Europe/London','EDI'],['Edmonton','Canada','America/Edmonton','YEG'],['Florence','Italy','Europe/Rome','FLR'],['Geneva','Switzerland','Europe/Zurich','GVA'],['Glasgow','United Kingdom','Europe/London','GLA'],['Guangzhou','China','Asia/Shanghai','CAN'],['Guatemala City','Guatemala','America/Guatemala','GUA'],['Hamburg','Germany','Europe/Berlin','HAM'],['Havana','Cuba','America/Havana','HAV'],['Hyderabad','India','Asia/Kolkata','HYD'],['Islamabad','Pakistan','Asia/Karachi','ISB'],['Jaipur','India','Asia/Kolkata','JAI'],['Jinan','China','Asia/Shanghai','TNA'],['Kabul','Afghanistan','Asia/Kabul','KBL'],['Kampala','Uganda','Africa/Kampala','EBB'],['Kanpur','India','Asia/Kolkata','KNU'],['Kansas City','United States','America/Chicago','MCI'],['Kigali','Rwanda','Africa/Kigali','KGL'],['Kingston','Jamaica','America/Jamaica','KIN'],['Kolkata','India','Asia/Kolkata','CCU'],['Krakow','Poland','Europe/Warsaw','KRK'],['Kuwait City','Kuwait','Asia/Kuwait','KWI'],['Kyiv','Ukraine','Europe/Kyiv','KBP'],['Lahore','Pakistan','Asia/Karachi','LHE'],['Las Vegas','United States','America/Los_Angeles','LAS'],['Leeds','United Kingdom','Europe/London','LBA'],['Lyon','France','Europe/Paris','LYS'],['Macau','Macau','Asia/Macau','MFM'],['Malaga','Spain','Europe/Madrid','AGP'],['Maldives (Male)','Maldives','Indian/Maldives','MLE'],['Manchester','United Kingdom','Europe/London','MAN'],['Manama','Bahrain','Asia/Bahrain','BAH'],['Marseille','France','Europe/Paris','MRS'],['Medellin','Colombia','America/Bogota','MDE'],['Muscat','Oman','Asia/Muscat','MCT'],['Nagoya','Japan','Asia/Tokyo','NGO'],['Nagpur','India','Asia/Kolkata','NAG'],['Nanjing','China','Asia/Shanghai','NKG'],['Nashville','United States','America/Chicago','BNA'],['Newcastle','United Kingdom','Europe/London','NCL'],['Nice','France','Europe/Paris','NCE'],['Orlando','United States','America/New_York','MCO'],['Ottawa','Canada','America/Toronto','YOW'],['Palermo','Italy','Europe/Rome','PMO'],['Panama City','Panama','America/Panama','PTY'],['Phnom Penh','Cambodia','Asia/Phnom_Penh','PNH'],['Phoenix','United States','America/Phoenix','PHX'],['Portland','United States','America/Los_Angeles','PDX'],['Porto','Portugal','Europe/Lisbon','OPO'],['Quito','Ecuador','America/Guayaquil','UIO'],['Riyadh','Saudi Arabia','Asia/Riyadh','RUH'],['Riga','Latvia','Europe/Riga','RIX'],['Riyadh','Saudi Arabia','Asia/Riyadh','RUH'],['Salvador','Brazil','America/Bahia','SSA'],['San Diego','United States','America/Los_Angeles','SAN'],['San Jose','United States','America/Los_Angeles','SJC'],['San Juan','Puerto Rico','America/Puerto_Rico','SJU'],['Seattle','United States','America/Los_Angeles','SEA'],['Shenzhen','China','Asia/Shanghai','SZX'],['Sofia','Bulgaria','Europe/Sofia','SOF'],['Stuttgart','Germany','Europe/Berlin','STR'],['Surabaya','Indonesia','Asia/Jakarta','SUB'],['Tashkent','Uzbekistan','Asia/Tashkent','TAS'],['Tbilisi','Georgia','Asia/Tbilisi','TBS'],['Tegucigalpa','Honduras','America/Tegucigalpa','TGU'],['Thessaloniki','Greece','Europe/Athens','SKG'],['Tianjin','China','Asia/Shanghai','TSN'],['Tirana','Albania','Europe/Tirane','TIA'],['Tripoli','Libya','Africa/Tripoli','MJI'],['Tunis','Tunisia','Africa/Tunis','TUN'],['Ulaanbaatar','Mongolia','Asia/Ulaanbaatar','UBN'],['Vadodara','India','Asia/Kolkata','BDQ'],['Venice','Italy','Europe/Rome','VCE'],['Verona','Italy','Europe/Rome','VRN'],['Wellington','New Zealand','Pacific/Auckland','WLG'],['Yangon','Myanmar','Asia/Yangon','RGN'],['Yerevan','Armenia','Asia/Yerevan','EVN'],['Zagreb','Croatia','Europe/Zagreb','ZAG'],['Zanzibar City','Tanzania','Africa/Dar_es_Salaam','ZNZ'],['Abuja','Nigeria','Africa/Lagos','ABV'],['Alexandria','Egypt','Africa/Cairo','HBE'],['Arequipa','Peru','America/Lima','AQP'],['Bamako','Mali','Africa/Bamako','BKO'],['Banjul','Gambia','Africa/Banjul','BJL'],['Beirut','Lebanon','Asia/Beirut','BEY'],['Bujumbura','Burundi','Africa/Bujumbura','BJM'],['Cotonou','Benin','Africa/Porto-Novo','COO'],['Douala','Cameroon','Africa/Douala','DLA'],['Entebbe','Uganda','Africa/Kampala','EBB'],['Freetown','Sierra Leone','Africa/Freetown','FNA'],['Harare','Zimbabwe','Africa/Harare','HRE'],['Lusaka','Zambia','Africa/Lusaka','LUN'],['Maputo','Mozambique','Africa/Maputo','MPM'],['Marrakesh','Morocco','Africa/Casablanca','RAK'],['Mombasa','Kenya','Africa/Nairobi','MBA'],['Monrovia','Liberia','Africa/Monrovia','ROB'],['Windhoek','Namibia','Africa/Windhoek','WDH'],['Antwerp','Belgium','Europe/Brussels','ANR'],['Bologna','Italy','Europe/Rome','BLQ'],['Bucharest','Romania','Europe/Bucharest','OTP'],['Chisinau','Moldova','Europe/Chisinau','RMO'],['Gothenburg','Sweden','Europe/Stockholm','GOT'],['Lille','France','Europe/Paris','LIL'],['Ljubljana','Slovenia','Europe/Ljubljana','LJU'],['Luxembourg City','Luxembourg','Europe/Luxembourg','LUX'],['Lviv','Ukraine','Europe/Kyiv','LWO'],['Malta','Malta','Europe/Malta','MLA'],['Nuremberg','Germany','Europe/Berlin','NUE'],['Seville','Spain','Europe/Madrid','SVQ'],['Tallinn','Estonia','Europe/Tallinn','TLL'],['Turin','Italy','Europe/Rome','TRN'],['Vilnius','Lithuania','Europe/Vilnius','VNO'],['Abilene','United States','America/Chicago','ABI'],['Calgary','Canada','America/Edmonton','YYC'],['Charleston','United States','America/New_York','CHS'],['Cincinnati','United States','America/New_York','CVG'],['Cleveland','United States','America/New_York','CLE'],['Detroit','United States','America/Detroit','DTW'],['Honolulu','United States','Pacific/Honolulu','HNL'],['Indianapolis','United States','America/Indiana/Indianapolis','IND'],['Memphis','United States','America/Chicago','MEM'],['Minneapolis','United States','America/Chicago','MSP'],['New Orleans','United States','America/Chicago','MSY'],['Philadelphia','United States','America/New_York','PHL'],['Pittsburgh','United States','America/New_York','PIT'],['Salt Lake City','United States','America/Denver','SLC'],['Tampa','United States','America/New_York','TPA'],['Winnipeg','Canada','America/Winnipeg','YWG'],['Halifax','Canada','America/Halifax','YHZ'],['Quebec City','Canada','America/Toronto','YQB'],['Curitiba','Brazil','America/Sao_Paulo','CWB'],['Fortaleza','Brazil','America/Fortaleza','FOR'],['Montevideo','Uruguay','America/Montevideo','MVD'],['La Paz','Bolivia','America/La_Paz','LPB'],['Asuncion','Paraguay','America/Asuncion','ASU'],['Caracas','Venezuela','America/Caracas','CCS'],['Guayaquil','Ecuador','America/Guayaquil','GYE'],['Medan','Indonesia','Asia/Jakarta','KNO'],['Yogyakarta','Indonesia','Asia/Jakarta','YIA'],['Surat','India','Asia/Kolkata','STV'],['Pune','India','Asia/Kolkata','PNQ'],['Lucknow','India','Asia/Kolkata','LKO'],['Coimbatore','India','Asia/Kolkata','CJB'],['Kochi','India','Asia/Kolkata','COK'],['Guwahati','India','Asia/Kolkata','GAU'],['Visakhapatnam','India','Asia/Kolkata','VTZ'],['Thiruvananthapuram','India','Asia/Kolkata','TRV'],['Bhubaneswar','India','Asia/Kolkata','BBI'],['Patna','India','Asia/Kolkata','PAT'],['Amritsar','India','Asia/Kolkata','ATQ'],['Mangalore','India','Asia/Kolkata','IXE'],['Ranchi','India','Asia/Kolkata','IXR'],['Raipur','India','Asia/Kolkata','RPR'],['Chandigarh','India','Asia/Kolkata','IXC'],['Jodhpur','India','Asia/Kolkata','JDH'],['Udaipur','India','Asia/Kolkata','UDR'],['Agra','India','Asia/Kolkata','AGR'],['Varanasi','India','Asia/Kolkata','VNS'],['Mysuru','India','Asia/Kolkata','MYQ']
].map(([name,country,zone,code])=>({name,country,zone,code}))
const allCities: City[] = Array.from(new Map(cities.map(city=>[city.code,city])).values())
const pad = (n:number) => String(n).padStart(2,'0')
const dateInput = (d:Date) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`
const timeInput = (d:Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
function wallTimeToUtc(date:string,time:string,zone:string) {
  const [y,m,d]=date.split('-').map(Number),[h,min]=time.split(':').map(Number)
  const target=Date.UTC(y,m-1,d,h,min); let guess=target
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
  for(let i=0;i<4;i++){const p=Object.fromEntries(fmt.formatToParts(new Date(guess)).map(x=>[x.type,x.value]));const shown=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);guess+=target-shown}
  return new Date(guess)
}
function offsetAt(date:Date,zone:string){return new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'shortOffset'}).formatToParts(date).find(p=>p.type==='timeZoneName')?.value.replace('GMT','UTC')??'UTC'}
function nextOffsetChange(zone:string,from:Date){
  const current=offsetAt(from,zone)
  for(let day=1;day<=370;day++){
    const probe=new Date(from.getTime()+day*86400000)
    if(offsetAt(probe,zone)!==current){
      const changedOffset=offsetAt(probe,zone)
      const label=new Intl.DateTimeFormat('en',{timeZone:zone,weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(probe)
      return {label,from:current,to:changedOffset}
    }
  }
  return null
}
function cityForZone(zone:string){return cities.find(c=>c.zone===zone)??{name:zone.split('/').pop()?.replace(/_/g,' ')??'Local time',country:'',zone,code:'LOCAL'}}
const initialCity=cityForZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
const dateLabel=(date:Date,zone:string)=>new Intl.DateTimeFormat('en',{timeZone:zone,weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(date)
const timeLabel=(date:Date,zone:string,format:'12'|'24')=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:format==='24'?'h23':'h12'}).format(date)

export default function App(){
  const now=new Date()
  const [from,setFrom]=useState<City>(initialCity)
  const [to,setTo]=useState<City>(cities.find(c=>c.code==='LHR')!)
  const [date,setDate]=useState(dateInput(now))
  const [time,setTime]=useState(timeInput(now))
  const [format,setFormat]=useState<'12'|'24'>('12')
  const [mode,setMode]=useState<'city'|'utc'>('city')
  const sourceZone=mode==='utc'?'Etc/UTC':from.zone
  const sourceName=mode==='utc'?'UTC':from.name
  const [copied,setCopied]=useState(false)
  const [page,setPage]=useState<'converter'|'worldclock'|'meeting'|'map'|'flightdeck'>('converter')
  const isVerificationLanding=window.location.pathname==='/verify-email';
  if(window.location.pathname==='/reset-password')return <ResetPasswordPage/>;
  if(isVerificationLanding)return <main className="page" style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:'24px'}}>
    <section className="auth-dialog" style={{width:'min(100%,460px)',textAlign:'center'}}>
      <div className="auth-dialog-mark" style={{margin:'0 auto 20px'}}><Globe2 size={24}/></div>
      <div className="section-kicker">TIMESHIFT ACCOUNT</div>
      <h2 style={{marginTop:12}}>Email verified successfully</h2>
      <p className="auth-subtitle">Your email address has been confirmed. Your TimeShift account is ready to use.</p>
      <a className="auth-submit" href="/" style={{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:8,textDecoration:'none',marginTop:20}}>Continue to log in <LogIn size={16}/></a>
    </section>
  </main>;
  const validTime=/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)
  const result=useMemo(()=>{try{if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return new Date();return wallTimeToUtc(date,time,sourceZone)}catch{return new Date()}},[date,time,sourceZone])
  const fromOffset=offsetAt(result,sourceZone),toOffset=offsetAt(result,to.zone)
  const dstChanges=useMemo(()=>({source:sourceZone==='Etc/UTC'?null:nextOffsetChange(sourceZone,new Date()),destination:nextOffsetChange(to.zone,new Date())}),[sourceZone,to.zone])
  const diff=(zone:string)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(result).map(x=>[x.type,x.value]));return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)/60000}
  const minutes=diff(to.zone)-diff(sourceZone)
  const calendarDay=(zone:string)=>{const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(result).map(part=>[part.type,part.value]));return Math.floor(Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day))/86400000)}
  const dayDifference=calendarDay(to.zone)-calendarDay(sourceZone)
  const dayStatus=dayDifference===0?'Same calendar day':dayDifference===1?'Next day':dayDifference===-1?'Previous day':dayDifference>1?'+'+dayDifference+' days later':Math.abs(dayDifference)+' days earlier'
  const dayStatusClass=dayDifference===0?'same-day':dayDifference>0?'next-day':'previous-day'
  const difference=minutes===0?'Same time':`${Math.floor(Math.abs(minutes)/60)}h ${Math.abs(minutes)%60?pad(Math.abs(minutes)%60)+'m ':''}${minutes>0?'ahead':'behind'}`
  const reset=()=>{const d=new Date();setFrom(initialCity);setTo(cities.find(c=>c.code==='LHR')!);setDate(dateInput(d));setTime(timeInput(d));setFormat('12')}
  const copy=async()=>{try{await navigator.clipboard.writeText(`${to.name}: ${dateLabel(result,to.zone)} · ${timeLabel(result,to.zone,format)} (${toOffset})`);setCopied(true);window.setTimeout(()=>setCopied(false),1600)}catch{setCopied(false)}}
  return <main className="page">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Globe2 size={19}/></span><span>time<span className="brand-light">shift</span></span></a><nav className="main-nav"><button className={page==='converter'?'active':''} onClick={()=>setPage('converter')}>Converter</button><button className={page==='worldclock'?'active':''} onClick={()=>setPage('worldclock')}>World Clock</button><button className={page==='meeting'?'active':''} onClick={()=>setPage('meeting')}>Meeting Planner</button><button className={page==='map'?'active':''} onClick={()=>setPage('map')}>World Map</button><button className={page==='flightdeck'?'active':''} onClick={()=>setPage('flightdeck')}>Flight Deck</button></nav><div className="topbar-actions"><div className="top-note"><span className="live-dot"/> Accurate worldwide time</div><AuthWidget/></div></header>
    <section className="hero"><div className="eyebrow"><Sparkles size={14}/> WORLD TIME CONVERTER</div><h1>Every time zone.<br/><span>One clear answer.</span></h1><p className="intro">Plan across cities without doing the timezone math. Pick a time, choose two places, and you're set.</p></section>
    {page==='converter'?<section className="converter" aria-label="Time zone converter">
      <div className="card-head"><div><div className="section-kicker">TIME ZONE CONVERTER</div><h2>Convert a time</h2></div><button className="reset-btn" onClick={reset}><RotateCcw size={14}/> Reset</button></div>
      <div className="mode-switch" role="group" aria-label="Conversion mode"><button className={mode==='city'?'active':''} onClick={()=>setMode('city')}>City to city</button><button className={mode==='utc'?'active':''} onClick={()=>setMode('utc')}>UTC to city</button></div>
      <div className="city-grid">{mode==='city'?<><CityPicker title="FROM" city={from} onChange={setFrom}/><button className="swap-btn" onClick={()=>{setFrom(to);setTo(from)}} aria-label="Swap cities"><ArrowLeftRight size={18}/></button><CityPicker title="TO" city={to} onChange={setTo}/></>:<><div className="utc-source"><span className="field-label">FROM TIME ZONE</span><div className="utc-tile"><span className="city-code">UTC</span><span><strong>Coordinated Universal Time</strong><small>UTC+00:00 · No daylight saving</small></span></div></div><span className="grid-spacer"/><CityPicker title="TO" city={to} onChange={setTo}/></>}</div>
      <div className="date-row"><div className="date-field"><span className="field-label"><Clock3 size={14}/> DATE & TIME IN {sourceName.toUpperCase()}</span><div className="datetime-inputs"><input aria-label="Date" type="date" value={date} onChange={e=>setDate(e.target.value)}/><input aria-label="24-hour time" type="text" inputMode="numeric" autoComplete="off" maxLength={5} placeholder="HH:MM" value={time} onChange={e=>{const raw=e.target.value.replace(/[^0-9]/g,'').slice(0,4);setTime(raw.length===4?raw.slice(0,2)+':'+raw.slice(2):raw)}} onBlur={()=>{const raw=time.replace(/[^0-9]/g,'');if(raw.length===3||raw.length===4){const v=raw.padStart(4,'0');setTime(v.slice(0,2)+':'+v.slice(2))}}}/></div>{!validTime&&<span className="time-hint">Enter time in 24-hour format (00:00–23:59).</span>}</div><div className="format-control"><span className="field-label">RESULT TIME FORMAT</span><div className="segmented"><button className={format==='12'?'active':''} onClick={()=>setFormat('12')}>12 hour</button><button className={format==='24'?'active':''} onClick={()=>setFormat('24')}>24 hour</button></div></div></div>
      <div className="result-panel"><div className="result-top"><span className="result-label"><span className="live-dot"/> CONVERTED LOCAL TIME</span><span className="result-zone">{to.code} · {toOffset}</span></div><div className="result-city">{to.name}<span>{to.country}</span></div><div className="result-time">{validTime?timeLabel(result,to.zone,format):'--:--'}</div><div className="result-date">{dateLabel(result,to.zone)}</div>{validTime&&<div className={`date-difference ${dayStatusClass}`}><span className="date-difference-dot"/>{dayStatus}<span className="date-difference-detail">{dayDifference===0?"Source and destination share the same date":dayDifference>0?`${to.name} is ${dayDifference} calendar day${dayDifference===1?"":"s"} ahead`:`${to.name} is ${Math.abs(dayDifference)} calendar day${Math.abs(dayDifference)===1?"":"s"} behind`}</span></div>}<div className="result-bottom"><span><Plane size={15}/> {difference}</span><button onClick={copy}>{copied?'Copied!':'Copy result'}</button></div></div>
      <div className="offset-line"><span>{sourceName} <b>{fromOffset}</b></span><span className="offset-dash"/><span>{to.name} <b>{toOffset}</b></span></div>
      {(dstChanges.source||dstChanges.destination)&&<div className="dst-alert"><div className="dst-alert-title"><Clock3 size={14}/> Upcoming daylight-saving change</div><div className="dst-alert-items">{dstChanges.source&&<span><b>{sourceName}</b> · {dstChanges.source.label}: {dstChanges.source.from} → {dstChanges.source.to}</span>}{dstChanges.destination&&<span><b>{to.name}</b> · {dstChanges.destination.label}: {dstChanges.destination.from} → {dstChanges.destination.to}</span>}</div></div>}
    </section>:page==='worldclock'?<WorldClock />:page==='meeting'?<MeetingPlanner />:page==='map'?<WorldMap />:<FlightDeck />}<footer><span>Built for clearer connections.</span><span>Time zone data powered by your device</span></footer>
  </main>
}
function CityPicker({title,city,onChange}:{title:string;city:City;onChange:(city:City)=>void}){
  const [open,setOpen]=useState(false),[query,setQuery]=useState('')
  const matches=cities.filter(c=>`${c.name} ${c.country} ${c.code}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="city-picker"><span className="field-label">{title} CITY</span><div className="city-select-wrap"><button className="city-select" type="button" aria-expanded={open} onClick={()=>{setOpen(!open);setQuery('')}}><span className="city-code">{city.code}</span><span className="selected-city">{city.name}, {city.country}</span><span className="select-chevron">⌄</span></button>{open&&<div className="city-menu"><div className="city-search"><Search size={15}/><input autoFocus aria-label="Search all cities and airports" placeholder="Search all cities, countries, time zones or airport codes…" value={query} onChange={e=>setQuery(e.target.value)}/><button type="button" aria-label="Close city search" onClick={()=>setOpen(false)}><X size={14}/></button></div><div className="city-options">{matches.length?matches.map(c=><button type="button" className={c.code===city.code?'city-option selected':'city-option'} key={c.code} onClick={()=>{onChange(c);setOpen(false);setQuery('')}}><span className="option-code">{c.code}</span><span><strong>{c.name}</strong><small>{c.country} · {c.zone}</small></span></button>):<div className="no-cities">No matching cities found.</div>}</div><div className="city-count">{matches.length} cities · major international airports</div></div>}</div><span className="city-country">{city.country} · {city.zone}</span></div>
}

function WorldClock(){
  const [now,setNow]=useState(()=>new Date())
  const [selected,setSelected]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('timeshift-world-clock-cities')||'["DEL","LHR"]') as string[]}catch{return ['DEL','LHR']}})
  const [query,setQuery]=useState('')
  const [adding,setAdding]=useState(false)
  const [favorites,setFavorites]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('timeshift-favorite-cities')||'[]') as string[]}catch{return []}})
  const [favoritesOnly,setFavoritesOnly]=useState(false)
  const [cloudSyncReady,setCloudSyncReady]=useState(false)
  const [cloudSyncStatus,setCloudSyncStatus]=useState<'checking'|'synced'|'guest'|'error'>('checking')
  useEffect(()=>{const timer=window.setInterval(()=>setNow(new Date()),1000);return()=>window.clearInterval(timer)},[])
  useEffect(()=>{localStorage.setItem('timeshift-favorite-cities',JSON.stringify(favorites))},[favorites])
  useEffect(()=>{localStorage.setItem('timeshift-world-clock-cities',JSON.stringify(selected))},[selected])
  useEffect(()=>{
    let active=true
    fetch('/api/worldclock/favorites',{credentials:'include'})
      .then(async response=>{
        if(response.status===401){if(active)setCloudSyncStatus('guest');return null}
        if(!response.ok)throw new Error('Could not load cloud favourites')
        return response.json() as Promise<{favorites:string[];selected:string[]}>
      })
      .then(data=>{if(active&&data){setFavorites(data.favorites);setSelected(data.selected);setCloudSyncReady(true);setCloudSyncStatus('synced')}})
      .catch(()=>{if(active)setCloudSyncStatus('error')})
    return()=>{active=false}
  },[])
  useEffect(()=>{
    if(!cloudSyncReady)return
    let active=true
    fetch('/api/worldclock/favorites',{method:'PUT',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({favorites,selected})})
      .then(response=>{if(active)setCloudSyncStatus(response.ok?'synced':'error')})
      .catch(()=>{if(active)setCloudSyncStatus('error')})
    return()=>{active=false}
  },[favorites,selected,cloudSyncReady])
  const toggleFavorite=(code:string)=>setFavorites(prev=>prev.includes(code)?prev.filter(item=>item!==code):[...prev,code])
  const normalizedQuery=query.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
  const available=allCities.filter(c=>!selected.includes(c.code)&&`${c.name} ${c.country} ${c.code} ${c.zone}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(normalizedQuery)).sort((a,b)=>a.name.localeCompare(b.name))
  const uniqueSelected=selected.map(code=>cities.find(c=>c.code===code)).filter((c):c is City=>Boolean(c))
  const visibleCities=uniqueSelected.filter(city=>!favoritesOnly||favorites.includes(city.code)).sort((a,b)=>Number(favorites.includes(b.code))-Number(favorites.includes(a.code))||a.name.localeCompare(b.name))
  return <section className="world-clock">
    <div className="world-head"><div><div className="section-kicker">LIVE WORLD TIME</div><h2>Your world, at a glance</h2><p>Keep track of local time across your favourite cities.</p><span className={`world-sync-status ${cloudSyncStatus}`}>{cloudSyncStatus==='synced'?'Synced to your account':cloudSyncStatus==='guest'?'Saved on this device':cloudSyncStatus==='error'?'Cloud sync unavailable':'Checking saved favourites…'}</span></div><div className="world-head-actions"><button className={favoritesOnly?'favorite-filter active':'favorite-filter'} onClick={()=>setFavoritesOnly(v=>!v)} aria-pressed={favoritesOnly}><Star size={14} fill={favoritesOnly?'currentColor':'none'}/> Favourites {favorites.length>0&&<span>{favorites.length}</span>}</button><button className="add-city-btn" onClick={()=>{setAdding(!adding);setQuery('')}}><Plus size={16}/> Add city</button></div></div>
    {adding&&<div className="add-city-panel"><div className="city-search"><Search size={15}/><input autoFocus aria-label="Search all cities and airports" placeholder="Search all cities, countries, time zones or airport codes…" value={query} onChange={e=>setQuery(e.target.value)}/><button type="button" aria-label="Close add city" onClick={()=>setAdding(false)}><X size={14}/></button></div><div className="add-city-results"><div className="world-search-count">{available.length} matching cities</div>{available.map(c=><button key={c.code} onClick={()=>{setSelected(prev=>[...prev,c.code]);setAdding(false);setQuery('')}}><span className="option-code">{c.code}</span><span><strong>{c.name}</strong><small>{c.country}</small></span><Plus size={15}/></button>)}{available.length===0&&<div className="no-cities">No cities found, or all matching cities are already added.</div>}</div></div>}
    <div className="world-grid">{visibleCities.map(city=><article className="world-card" key={city.code}><div className="world-card-top"><span className="world-code">{city.code}</span><div className="world-card-actions"><button className={favorites.includes(city.code)?'favorite-city active':'favorite-city'} aria-label={favorites.includes(city.code)?'Remove '+city.name+' from favourites':'Add '+city.name+' to favourites'} title={favorites.includes(city.code)?'Remove favourite':'Add to favourites'} onClick={()=>toggleFavorite(city.code)}><Star size={15} fill={favorites.includes(city.code)?'currentColor':'none'}/></button><button className="remove-city" aria-label={`Remove ${city.name}`} onClick={()=>setSelected(prev=>prev.filter(code=>code!==city.code))}><Trash2 size={14}/></button></div></div><div className="world-city-name">{city.name}</div><div className="world-country">{city.country}</div><div className="world-time">{new Intl.DateTimeFormat('en-GB',{timeZone:city.zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(now)}</div><div className="world-date">{new Intl.DateTimeFormat('en',{timeZone:city.zone,weekday:'long',month:'short',day:'numeric',year:'numeric'}).format(now)}</div><div className="world-card-bottom"><span>{offsetAt(now,city.zone)}</span><span>{new Intl.DateTimeFormat('en',{timeZone:city.zone,hour:'numeric',hour12:true}).format(now).toLowerCase().includes('am')?'Morning':new Intl.DateTimeFormat('en',{timeZone:city.zone,hour:'numeric',hour12:true}).format(now).toLowerCase().includes('pm')?'Afternoon':'Local time'}</span></div></article>)}</div>
    {favoritesOnly&&visibleCities.length===0&&<div className="empty-world"><Star size={25}/><strong>No favourite cities on your clock</strong><span>Tap the star on a city card to save it here.</span><button className="add-city-btn" onClick={()=>setFavoritesOnly(false)}>Show all cities</button></div>}
    {!favoritesOnly&&uniqueSelected.length===0&&<div className="empty-world"><Globe2 size={28}/><strong>No cities on your clock yet</strong><span>Add a city to start tracking local time.</span><button className="add-city-btn" onClick={()=>setAdding(true)}><Plus size={15}/> Add your first city</button></div>}
  </section>
}


function zonedParts(date:Date,zone:string){
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(p=>[p.type,p.value]))
  return {weekday:parts.weekday,hour:Number(parts.hour),minute:Number(parts.minute)}
}
function MeetingPlanner(){
  const [selected,setSelected]=useState<string[]>(['DEL','LHR','JFK','HND'])
  const [query,setQuery]=useState('')
  const [start,setStart]=useState('09:00')
  const [end,setEnd]=useState('17:00')
  const [showAdd,setShowAdd]=useState(false)
  const participants=selected.map(code=>allCities.find(c=>c.code===code)).filter((c):c is City=>Boolean(c))
  const available=allCities.filter(c=>!selected.includes(c.code)&&(c.name+' '+c.country+' '+c.code+' '+c.zone).toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name))
  const startM=Number(start.slice(0,2))*60+Number(start.slice(3,5))
  const endM=Number(end.slice(0,2))*60+Number(end.slice(3,5))
  const slots=useMemo(()=>{
    if(participants.length<2||startM>=endM)return []
    const now=Date.now(),first=Math.ceil(now/1800000)*1800000,found:Date[]=[]
    for(let t=first;t<now+8*86400000&&found.length<12;t+=1800000){
      const candidate=new Date(t)
      const fits=participants.every(city=>{const p=zonedParts(candidate,city.zone),minute=p.hour*60+p.minute;return p.weekday!=='Sat'&&p.weekday!=='Sun'&&minute>=startM&&minute+30<=endM})
      if(fits)found.push(candidate)
    }
    return found
  },[selected.join('|'),startM,endM])
  const local=(d:Date,z:string)=>new Intl.DateTimeFormat('en',{timeZone:z,weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d)
  return <section className="meeting-planner">
    <div className="meeting-head"><div><div className="section-kicker">GLOBAL MEETING PLANNER</div><h2>Find a time that works for everyone</h2><p>Compare local working hours and discover upcoming meeting slots across cities.</p></div><span className="meeting-icon"><Clock3 size={22}/></span></div>
    <div className="meeting-settings"><div><label className="field-label" htmlFor="meeting-start">WORKDAY START</label><input id="meeting-start" type="time" value={start} onChange={e=>setStart(e.target.value)}/></div><div><label className="field-label" htmlFor="meeting-end">WORKDAY END</label><input id="meeting-end" type="time" value={end} onChange={e=>setEnd(e.target.value)}/></div><div className="meeting-rule">Working days: Monday–Friday · Slots: 30 minutes</div></div>
    <div className="meeting-participants"><div className="meeting-subhead"><div><h3>Participants</h3><p>{participants.length} cities selected</p></div><button className="add-city-btn" onClick={()=>{setShowAdd(!showAdd);setQuery('')}}><Plus size={15}/> Add city</button></div>
    {showAdd&&<div className="add-city-panel"><div className="city-search"><Search size={15}/><input autoFocus placeholder="Search city, country or airport code…" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={()=>setShowAdd(false)} aria-label="Close city search"><X size={14}/></button></div><div className="add-city-results">{available.map(c=><button key={c.code} onClick={()=>setSelected(p=>[...p,c.code])}><span className="option-code">{c.code}</span><span><strong>{c.name}</strong><small>{c.country}</small></span><Plus size={14}/></button>)}{!available.length&&<div className="no-cities">No matching cities.</div>}</div></div>}
    <div className="participant-list">{participants.map(c=><div className="participant-chip" key={c.code}><span className="option-code">{c.code}</span><span>{c.name}, {c.country}</span><button aria-label={'Remove '+c.name} onClick={()=>setSelected(p=>p.filter(code=>code!==c.code))}><X size={14}/></button></div>)}</div></div>
    <div className="meeting-results"><div className="meeting-subhead"><div><h3>Suggested meeting times</h3><p>Upcoming slots that fit every selected city’s workday.</p></div><span className="slot-count">{slots.length} found</span></div>
    {participants.length<2?<div className="meeting-empty">Select at least two cities to find a shared meeting time.</div>:startM>=endM?<div className="meeting-empty">Choose a workday start earlier than the end time.</div>:slots.length===0?<div className="meeting-empty">No overlapping work hours found in the next 7 days. Try widening the workday hours or removing a city.</div>:<div className="meeting-slots">{slots.map((slot,i)=><article className="meeting-slot" key={slot.toISOString()}><div className="slot-utc"><span>OPTION {i+1}</span><strong>{new Intl.DateTimeFormat('en',{timeZone:'Etc/UTC',weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(slot)}</strong><small>UTC</small></div><div className="slot-cities">{participants.map(c=><div key={c.code}><span>{c.name}</span><strong>{local(slot,c.zone)}</strong></div>)}</div><button className="copy-slot" onClick={()=>navigator.clipboard?.writeText('Meeting option: '+participants.map(c=>c.name+' '+local(slot,c.zone)).join(' | '))}>Copy</button></article>)}</div>}
    </div>
  </section>
}


function WorldMap(){
 const [now,setNow]=useState(()=>new Date())
 const [query,setQuery]=useState('')
 const [active,setActive]=useState('LHR')
 const mapElement=useRef<HTMLDivElement|null>(null)
 const mapRef=useRef<L.Map|null>(null)
 const markersRef=useRef<Record<string,L.CircleMarker>>({})
 useEffect(()=>{const timer=window.setInterval(()=>setNow(new Date()),1000);return()=>window.clearInterval(timer)},[])
 const mapped=Array.from(new Map(allCities.map(city=>[city.code,city])).values()).filter(c=>cityCoordinates[c.code])
 const visible=mapped.filter(c=>(c.name+' '+c.country+' '+c.code+' '+c.zone).toLowerCase().includes(query.toLowerCase().trim())).sort((a,b)=>a.name.localeCompare(b.name))
 const city=mapped.find(c=>c.code===active)||mapped[0]
 useEffect(()=>{
  if(!mapElement.current||mapRef.current)return
  const map=L.map(mapElement.current,{zoomControl:false,scrollWheelZoom:true,doubleClickZoom:true,worldCopyJump:true,minZoom:2,maxZoom:12}).setView([22,12],2)
  mapRef.current=map
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,attribution:'Tiles &copy; <a href="https://www.esri.com/">Esri</a>, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map)
  L.control.zoom({position:'topright'}).addTo(map)
  mapped.forEach(c=>{
   const [lat,lon]=cityCoordinates[c.code]
   const marker=L.circleMarker([lat,lon],{radius:4,color:'#0c1a2d',weight:1.5,fillColor:'#a8c7f0',fillOpacity:.95})
   marker.bindTooltip(c.name+', '+c.country,{direction:'top',offset:[0,-5]})
   marker.on('click',()=>setActive(c.code))
   marker.addTo(map)
   markersRef.current[c.code]=marker
  })
  window.setTimeout(()=>map.invalidateSize(),100)
  return ()=>{map.remove();mapRef.current=null;markersRef.current={}}
 },[])
 useEffect(()=>{
  Object.entries(markersRef.current).forEach(([code,marker])=>marker.setStyle(code===active?{radius:8,color:'#e7fff8',weight:2,fillColor:'#63dfbb',fillOpacity:1}:{radius:4,color:'#0c1a2d',weight:1.5,fillColor:'#a8c7f0',fillOpacity:.95}))
  const coords=cityCoordinates[active]
  if(coords&&mapRef.current)mapRef.current.panTo(coords,{animate:true,duration:.35})
 },[active])
 return <section className="world-map-page">
  <div className="map-heading"><div><div className="section-kicker">EXPLORE WORLD TIME</div><h2>World time map</h2><p>Explore an accurate world map and see live time in all {mapped.length} converter cities.</p></div><div className="map-live"><span className="live-dot"/> LIVE</div></div>
  <div className="map-layout">
   <div className="map-canvas">
    <div ref={mapElement} className="leaflet-world-map" aria-label="Interactive world map. Scroll or use controls to zoom; drag to pan."/>
    <div className="map-legend"><span><i/> Airport cities</span><span><i className="selected-legend"/> Selected city</span><span>{mapped.length} cities plotted</span><span className="map-hint">Scroll to zoom · Drag to move</span><span className="map-source">Airport coordinates: <a href="https://github.com/mwgg/Airports" target="_blank" rel="noreferrer">mwgg/Airports</a></span></div>
   </div>
   <aside className="map-sidebar">
    <div className="city-search map-search"><Search size={15}/><input aria-label="Search all converter cities" placeholder="Find any city or airport code…" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={()=>setQuery('')} aria-label="Clear search"><X size={14}/></button></div>
    {query&&<div className="map-results">{visible.slice(0,60).map(c=><button key={c.code} onClick={()=>{setActive(c.code);setQuery('')}}><span className="option-code">{c.code}</span><span><strong>{c.name}</strong><small>{c.country}</small></span></button>)}{visible.length===0&&<p>No cities match your search.</p>}</div>}
    <div className="map-city-card"><span className="world-code">{city.code}</span><h3>{city.name}</h3><p>{city.country} · {city.zone}</p><strong className="map-time">{new Intl.DateTimeFormat('en-GB',{timeZone:city.zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(now)}</strong><span className="map-date">{new Intl.DateTimeFormat('en',{timeZone:city.zone,weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(now)}</span><div className="map-offset">{offsetAt(now,city.zone)} <span>UTC offset</span></div></div>
    <div className="map-city-list">{mapped.filter(c=>c.code!==city.code).slice(0,10).map(c=><button key={c.code} onClick={()=>setActive(c.code)}><span>{c.name}</span><strong>{new Intl.DateTimeFormat('en-GB',{timeZone:c.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now)}</strong></button>)}</div>
   </aside>
  </div>
 </section>
}


type Airport = { id:string; name:string; city:string; country:string; iata:string; icao:string; lat:number; lon:number; elevationFt:number|null; scheduled:boolean }

const AIRPORTS_CSV_URL = '/airports-large.csv'

function parseAirportCsv(csv:string): Airport[] {
 const rows:string[][]=[]; let row:string[]=[]; let field=''; let quoted=false
 for(let i=0;i<csv.length;i++){const ch=csv[i]
  if(quoted){if(ch==='"'&&csv[i+1]==='"'){field+='"';i++}else if(ch==='"')quoted=false;else field+=ch}
  else if(ch==='"')quoted=true
  else if(ch===','){row.push(field);field=''}
  else if(ch==='\n'){row.push(field);rows.push(row);row=[];field=''}
  else if(ch!=='\r')field+=ch
 }
 if(field||row.length){row.push(field);rows.push(row)}
 const header=rows.shift()??[]; const ix=(key:string)=>header.indexOf(key)
 const get=(r:string[],key:string)=>r[ix(key)]??''
 return rows.filter(r=>get(r,'type')==='large_airport').map(r=>({
  id:get(r,'id'),name:get(r,'name'),city:get(r,'municipality'),country:get(r,'iso_country'),
  iata:get(r,'iata_code'),icao:get(r,'icao_code')||get(r,'ident'),
  lat:Number(get(r,'latitude_deg')),lon:Number(get(r,'longitude_deg')),
  elevationFt:get(r,'elevation_ft')?Number(get(r,'elevation_ft')):null,
  scheduled:get(r,'scheduled_service')==='yes'
 })).filter(a=>Number.isFinite(a.lat)&&Number.isFinite(a.lon))
}

function AirportSearch({label,value,airports,onChange}:{label:string;value:string;airports:Airport[];onChange:(code:string)=>void}){
 const [query,setQuery]=useState('')
 const [open,setOpen]=useState(false)
 const selected=airports.find(a=>(a.iata||a.icao)===value)
 const results=useMemo(()=>{const q=query.trim().toLowerCase();if(!q)return airports.filter(a=>a.scheduled&&a.iata).slice(0,12);return airports.filter(a=>[a.iata,a.icao,a.name,a.city,a.country].some(v=>v.toLowerCase().includes(q))).slice(0,18)},[airports,query])
 return <label className="flightdeck-airport-picker"><span>{label}</span><div className="flightdeck-airport-input-wrap"><Search size={14}/><input value={open?query:(selected?selected.iata+' · '+(selected.city||selected.name):value)} placeholder="Search airport, city or code" onFocus={()=>{setQuery('');setOpen(true)}} onChange={e=>{setQuery(e.target.value);setOpen(true)}} onBlur={()=>window.setTimeout(()=>setOpen(false),160)} aria-label={label}/></div>{open&&<div className="flightdeck-airport-results">{results.length?results.map(a=><button type="button" key={a.id} onMouseDown={e=>e.preventDefault()} onClick={()=>{onChange(a.iata||a.icao);setQuery('');setOpen(false)}}><strong>{a.iata||a.icao}</strong><span><b>{a.name}</b><small>{[a.city,a.country].filter(Boolean).join(', ')} · {a.icao}</small></span></button>):<p>No matching large airports found.</p>}</div>}</label>
}

function airportDistanceNm(a:Airport,b:Airport){const rad=(v:number)=>v*Math.PI/180;const dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon);const h=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return 3440.065*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h))}
function greatCirclePoints(a:Airport,b:Airport,count=80):[number,number][]{const rad=(v:number)=>v*Math.PI/180;const lat1=rad(a.lat),lon1=rad(a.lon),lat2=rad(b.lat),lon2=rad(b.lon);const d=2*Math.asin(Math.sqrt(Math.sin((lat2-lat1)/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin((lon2-lon1)/2)**2));if(d===0)return [[a.lat,a.lon],[b.lat,b.lon]];const points:[number,number][]=[];for(let i=0;i<=count;i++){const t=i/count,A=Math.sin((1-t)*d)/Math.sin(d),B=Math.sin(t*d)/Math.sin(d);const x=A*Math.cos(lat1)*Math.cos(lon1)+B*Math.cos(lat2)*Math.cos(lon2);const y=A*Math.cos(lat1)*Math.sin(lon1)+B*Math.cos(lat2)*Math.sin(lon2);const z=A*Math.sin(lat1)+B*Math.sin(lat2);points.push([Math.atan2(z,Math.sqrt(x*x+y*y))*180/Math.PI,Math.atan2(y,x)*180/Math.PI])}return points}

function airportZone(airport:Airport){try{return tzLookup(airport.lat,airport.lon)}catch{return 'Etc/UTC'}}
function flightLocal(date:Date,zone:string){return {date:new Intl.DateTimeFormat('en',{timeZone:zone,weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(date),time:new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date),offset:offsetAt(date,zone)}}
type WeatherReport = {
  icaoId?: string; name?: string; rawOb?: string; rawTAF?: string;
  temp?: number | null; dewp?: number | null; wdir?: number | string | null;
  wspd?: number | null; wgst?: number | null; visib?: number | string | null;
  altim?: number | null; slp?: number | null; wxString?: string | null;
  fltCat?: string; obsTime?: number; reportTime?: string; issueTime?: string;
  validTimeFrom?: number | string; validTimeTo?: number | string;
}
function weatherTimestamp(value: number | string | undefined, zone: string) {
  if (value === undefined || value === null) return 'Time unavailable'
  const date = typeof value === 'number' ? new Date(value * 1000) : new Date(value)
  if (Number.isNaN(date.getTime())) return 'Time unavailable'
  const local = date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZone: zone })
  const utc = date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })
  return local + ' local · ' + utc + ' UTC'
}
function weatherCodeDescription(code: string) {
  const intensity = code.startsWith('+') ? 'Heavy ' : code.startsWith('-') ? 'Light ' : ''
  const clean = code.replace(/^[+-]/, '').replace(/^VC/, 'Nearby ')
  const groups: Record<string,string> = { MI:'Shallow', PR:'Partial', BC:'Patches of', DR:'Low drifting', BL:'Blowing', SH:'Showers of', TS:'Thunderstorms with', FZ:'Freezing', DZ:'drizzle', RA:'rain', SN:'snow', SG:'snow grains', IC:'ice crystals', PL:'ice pellets', GR:'hail', GS:'small hail', UP:'unknown precipitation', BR:'mist', FG:'fog', FU:'smoke', VA:'volcanic ash', DU:'dust', SA:'sand', HZ:'haze', PY:'spray', PO:'dust whirls', SQ:'squalls', FC:'funnel cloud', SS:'sandstorm', DS:'duststorm' }
  const parts:string[]=[]
  let prefix=''
  for(let i=0;i<clean.length;){
    const pair=clean.slice(i,i+2)
    if(['MI','PR','BC','DR','BL','SH','TS','FZ'].includes(pair)){prefix+=(groups[pair]||'')+' ';i+=2;continue}
    const word=groups[pair]
    if(word){parts.push(prefix+word);prefix='';i+=2;continue}
    i+=1
  }
  return parts.length ? intensity+parts.join(', ') : code
}
function cloudDescription(group:string) {
  const cover=group.slice(0,3)
  const amount:Record<string,string>={SKC:'Clear sky',CLR:'Clear sky',NSC:'No significant cloud',NCD:'No cloud detected',FEW:'A few clouds',SCT:'Scattered clouds',BKN:'Broken cloud',OVC:'Overcast'}
  const height=Number(group.slice(3,6))
  return (amount[cover]||cover)+(Number.isFinite(height)&&group.slice(3,6).match(/^\d{3}$/)?' at '+(height*100).toLocaleString()+' ft':'')
}
function decodeWeatherReport(raw:string) {
  const tokens=raw.toUpperCase().replace(/=/g,' ').trim().split(/\s+/)
  const wind=tokens.find(t=>/^(\d{3}|VRB)\d{2,3}(G\d{2,3})?(KT|MPS)$/.test(t))
  const visibility=tokens.find(t=>/^(\d{4}|\d+SM|P6SM|M1\/4SM)$/.test(t))
  const clouds=tokens.filter(t=>/^(FEW|SCT|BKN|OVC|SKC|CLR|NSC|NCD)\d{3}CB?$/.test(t)||/^(SKC|CLR|NSC|NCD)$/.test(t))
  const wx=tokens.filter(t=>/^[+-]?(VC)?(MI|PR|BC|DR|BL|SH|TS|FZ)?(DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)+$/.test(t))
  const temp=tokens.find(t=>/^(M?\d{2})\/(M?\d{2})$/.test(t))
  const vis=visibility ? visibility==='9999'?'10 km or more':visibility==='P6SM'?'More than 6 statute miles':visibility==='M1/4SM'?'Less than ¼ statute mile':visibility.endsWith('SM')?visibility.replace('SM',' statute miles'):visibility+' metres' : 'Not reported'
  const windText=wind?wind==='00000KT'?'Calm':(wind.startsWith('VRB')?'Variable direction':wind.slice(0,3)+'°')+' at '+wind.match(/^(?:\d{3}|VRB)(\d{2,3})/)?.[1]+' kt'+(wind.match(/G(\d{2,3})/)?.[1]?' gusting '+wind.match(/G(\d{2,3})/)?.[1]+' kt':''):'Not reported'
  return {windText,visibilityText:vis,cloudText:clouds.length?clouds.map(cloudDescription).join(' · '):'Cloud layers not reported',weatherText:wx.length?wx.map(weatherCodeDescription).join(' · '):'No significant weather reported',temperature:temp?temp.split('/')[0].replace('M','−')+'°C':null,dewpoint:temp?temp.split('/')[1].replace('M','−')+'°C':null}
}
function tafHumanForecast(raw:string) {
  const tokens=raw.toUpperCase().replace(/=/g,' ').trim().split(/\s+/)
  const sections:{label:string;detail:string[]}[]=[]
  let current:{label:string;detail:string[]}|null=null
  const isChange=(t:string)=>/^(FM\d{6}|BECMG|TEMPO|PROB\d{2}|INTER)$/.test(t)
  const describe=(t:string)=>{
    if(/^(\d{3}|VRB)\d{2,3}(G\d{2,3})?KT$/.test(t)){const m=t.match(/^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT$/)!;return 'Wind: '+(m[1]==='VRB'?'variable direction':m[1]+'°')+' at '+m[2]+' kt'+(m[3]?', gusting '+m[3]+' kt':'')}
    if(/^(\d{4}|P6SM|M1\/4SM)$/.test(t))return 'Visibility: '+(t==='9999'?'10 km or more':t==='P6SM'?'more than 6 statute miles':t==='M1/4SM'?'less than ¼ statute mile':t+' metres')
    if(/^[+-]?(VC)?(MI|PR|BC|DR|BL|SH|TS|FZ)?(DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)+$/.test(t))return 'Weather: '+weatherCodeDescription(t)
    if(/^(FEW|SCT|BKN|OVC)\d{3}(CB|TCU)?$/.test(t))return cloudDescription(t)+(t.endsWith('CB')?' · cumulonimbus':t.endsWith('TCU')?' · towering cumulus':'')
    if(/^TXM?\d{2}\//.test(t))return 'Forecast maximum temperature: '+t.slice(2).replace('M','−')+'°C'
    if(/^TNM?\d{2}\//.test(t))return 'Forecast minimum temperature: '+t.slice(2).replace('M','−')+'°C'
    return ''
  }
  for(const token of tokens){
    if(token==='TAF'||token==='AMD'||token==='COR'||/^[A-Z]{4}$/.test(token)||/^\d{6}Z$/.test(token)||/^\d{4}\/\d{4}$/.test(token)||token==='NIL')continue
    if(isChange(token)){if(current)sections.push(current);const label=token.startsWith('FM')?'From '+token.slice(2,4)+':'+token.slice(4,6)+' UTC':token==='TEMPO'?'Temporary conditions':token==='BECMG'?'Becoming':token.startsWith('PROB')?'Probability '+token.slice(4)+'%':'Forecast conditions';current={label,detail:[]};continue}
    const detail=describe(token)
    if(detail){if(!current)current={label:'Prevailing forecast',detail:[]};current.detail.push(detail)}
  }
  if(current)sections.push(current)
  return sections.filter(x=>x.detail.length)
}
function WeatherAirportCard({ airport, metar, taf, loading, error }: { airport: Airport; metar?: WeatherReport; taf?: WeatherReport; loading: boolean; error: string }) {
  const icao = airport.icao || ''
  const decoded = metar?.rawOb ? decodeWeatherReport(metar.rawOb) : null
  const tafSections = taf?.rawTAF ? tafHumanForecast(taf.rawTAF) : []
  return <article className="flightdeck-weather-card">
    <div className="flightdeck-weather-card-head"><div><span className="flightdeck-directory-code">{icao || airport.iata}</span><h3>{airport.city || airport.name}</h3><p>{airport.name} · {airport.country}</p></div>{metar?.fltCat && <span className={'flightdeck-flight-category category-' + metar.fltCat.toLowerCase()}>{metar.fltCat} · {metar.fltCat==='VFR'?'Good visibility':metar.fltCat==='MVFR'?'Reduced visibility':metar.fltCat==='IFR'?'Low visibility':'Very low visibility'}</span>}</div>
    {!/^[A-Z0-9]{4}$/.test(icao) ? <div className="flightdeck-weather-empty">A four-character ICAO station identifier is not available for this airport.</div> : loading ? <div className="flightdeck-weather-empty">Loading latest observations and forecast…</div> : error ? <div className="flightdeck-weather-empty">{error}</div> : <>
      <div className="flightdeck-weather-section-title"><span>WHAT IS HAPPENING NOW · METAR</span><small>{metar ? weatherTimestamp(metar.obsTime, airportZone(airport)) : 'No recent report'}</small></div>
      {metar ? <><div className="flightdeck-weather-human-summary"><div className="flightdeck-weather-condition"><span>Current conditions</span><strong>{decoded?.weatherText||'Weather not reported'}</strong><small>{metar.fltCat==='VFR'?'Visual flying conditions':metar.fltCat==='MVFR'?'Marginal visual conditions':metar.fltCat==='IFR'?'Instrument conditions · reduced visibility':metar.fltCat==='LIFR'?'Very low visibility · instrument conditions':'Flight category unavailable'}</small></div><div className="flightdeck-weather-human-grid"><div><small>WIND</small><strong>{decoded?.windText||'Not reported'}</strong></div><div><small>VISIBILITY</small><strong>{decoded?.visibilityText||'Not reported'}</strong></div><div><small>CLOUDS</small><strong>{decoded?.cloudText||'Not reported'}</strong></div><div><small>TEMPERATURE / DEW POINT</small><strong>{decoded?.temperature||'—'} / {decoded?.dewpoint||'—'}</strong></div><div><small>PRESSURE</small><strong>{metar.altim==null?'Not reported':metar.altim+' hPa'}</strong></div></div></div>{metar.rawOb&&<details className="flightdeck-weather-raw"><summary>Show original METAR code</summary><code>{metar.rawOb}</code></details>}</> : <div className="flightdeck-weather-empty">No recent METAR is available for {icao}.</div>}
      <div className="flightdeck-weather-section-title taf-title"><span>WHAT IS EXPECTED · TAF FORECAST</span><small>{taf?.issueTime?'Issued '+weatherTimestamp(taf.issueTime, airportZone(airport)):'No current forecast'}</small></div>
      {taf?.rawTAF ? <div className="flightdeck-taf-human">{tafSections.length?tafSections.map((section,index)=><article key={index}><b>{section.label}</b><ul>{section.detail.map((d,i)=><li key={i}>{d}</li>)}</ul></article>):<p>Forecast is available, but its coded groups could not be translated. See the original report below.</p>}<details className="flightdeck-weather-raw"><summary>Show original TAF code</summary><code>{taf.rawTAF}</code></details></div> : <div className="flightdeck-weather-empty compact">No current TAF forecast is available for {icao}.</div>}
    </>}
  </article>
}
function FlightDeck(){
 const [section,setSection]=useState<'route'|'airports'|'tracking'|'journey'|'weather'>('route')
 const [showGuide,setShowGuide]=useState(false)
 const [from,setFrom]=useState('JFK'); const [to,setTo]=useState('LHR')
 const [date,setDate]=useState(dateInput(new Date())); const [departureTime,setDepartureTime]=useState('09:00'); const [airports,setAirports]=useState<Airport[]>([]); const [loadingAirports,setLoadingAirports]=useState(true); const [airportError,setAirportError]=useState('')
 const [directoryQuery,setDirectoryQuery]=useState('')
 const [selectedAirportCode,setSelectedAirportCode]=useState('DEL')
 const [nearbyAircraft,setNearbyAircraft]=useState<Record<string, any>[]>([])
 const [aircraftLoading,setAircraftLoading]=useState(false)
 const [aircraftError,setAircraftError]=useState('')
 const [aircraftUpdatedAt,setAircraftUpdatedAt]=useState<Date|null>(null)
 const [aircraftRefresh,setAircraftRefresh]=useState(0)
 const [journeyStops,setJourneyStops]=useState<string[]>(['JFK','LHR'])
 const [layoverMinutes,setLayoverMinutes]=useState(120)
 const [weatherMetars,setWeatherMetars]=useState<Record<string,WeatherReport>>({})
 const [weatherTafs,setWeatherTafs]=useState<Record<string,WeatherReport>>({})
 const [weatherLoading,setWeatherLoading]=useState(false)
 const [weatherError,setWeatherError]=useState('')
 const [weatherRefresh,setWeatherRefresh]=useState(0)
 const routeMapElement=useRef<HTMLDivElement|null>(null)
 const routeMapRef=useRef<L.Map|null>(null)
 const originAirport=airports.find(a=>(a.iata||a.icao)===from)
 const destinationAirport=airports.find(a=>(a.iata||a.icao)===to)
 const intelligenceAirport=airports.find(a=>(a.iata||a.icao)===selectedAirportCode)
 const routeNm=originAirport&&destinationAirport?airportDistanceNm(originAirport,destinationAirport):0
 const originZone=originAirport?airportZone(originAirport):'Etc/UTC'
 const destinationZone=destinationAirport?airportZone(destinationAirport):'Etc/UTC'
 const estimatedDurationMinutes=Math.max(0,Math.round(routeNm*1.852/850*60)+30)
 const departureUtc=originAirport&&destinationAirport&&date&&/^([01]\d|2[0-3]):[0-5]\d$/.test(departureTime)?wallTimeToUtc(date,departureTime,originZone):null
 const estimatedArrivalUtc=departureUtc?new Date(departureUtc.getTime()+estimatedDurationMinutes*60000):null
 const departureLocal=departureUtc?flightLocal(departureUtc,originZone):null
 const arrivalLocal=estimatedArrivalUtc?flightLocal(estimatedArrivalUtc,destinationZone):null
 useEffect(()=>{if(section!=='route'||!routeMapElement.current||!originAirport||!destinationAirport)return;const map=L.map(routeMapElement.current,{zoomControl:true,scrollWheelZoom:true,worldCopyJump:true,minZoom:2,maxZoom:10});routeMapRef.current=map;L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,attribution:'Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'}).addTo(map);const route=L.polyline(greatCirclePoints(originAirport,destinationAirport),{color:'#72c8ed',weight:3,opacity:.95,dashArray:'7 7'}).addTo(map);const markerStyle={radius:7,color:'#d9efff',weight:2,fillColor:'#5ac7aa',fillOpacity:1};L.circleMarker([originAirport.lat,originAirport.lon],markerStyle).bindTooltip(originAirport.iata+' · '+originAirport.name).addTo(map);L.circleMarker([destinationAirport.lat,destinationAirport.lon],{...markerStyle,fillColor:'#e5b66a'}).bindTooltip(destinationAirport.iata+' · '+destinationAirport.name).addTo(map);map.fitBounds(route.getBounds(),{padding:[42,42],maxZoom:5});window.setTimeout(()=>map.invalidateSize(),100);return()=>{map.remove();routeMapRef.current=null}},[section,originAirport?.id,destinationAirport?.id])
 useEffect(()=>{const controller=new AbortController();fetch(AIRPORTS_CSV_URL,{signal:controller.signal}).then(r=>{if(!r.ok)throw new Error('Airport data could not be loaded');return r.text()}).then(csv=>setAirports(parseAirportCsv(csv))).catch(e=>{if(!(e instanceof DOMException&&e.name==='AbortError'))setAirportError('Could not load the global airport directory. Check your connection and try again.')}).finally(()=>setLoadingAirports(false));return()=>controller.abort()},[])
 useEffect(()=>{
  if(section!=='airports'||!intelligenceAirport)return
  const controller=new AbortController()
  setAircraftLoading(true);setAircraftError('')
  fetch('/api/nearby-aircraft?lat='+intelligenceAirport.lat+'&lon='+intelligenceAirport.lon+'&radius=100',{signal:controller.signal,cache:'no-store'})
   .then(async response=>{const payload=await response.json();if(!response.ok)throw new Error(payload.error||'Aircraft data request failed.');return payload})
   .then(payload=>{setNearbyAircraft(Array.isArray(payload.aircraft)?payload.aircraft:[]);setAircraftUpdatedAt(new Date())})
   .catch(error=>{if(error instanceof Error&&error.name!=='AbortError')setAircraftError(error.message||'Unable to load nearby aircraft.')})
   .finally(()=>{if(!controller.signal.aborted)setAircraftLoading(false)})
  return()=>controller.abort()
 },[section,intelligenceAirport?.id,aircraftRefresh])
 useEffect(()=>{
  if(section!=='weather'||!airports.length)return
  const selected=[originAirport,destinationAirport].filter((a):a is Airport=>Boolean(a))
  const stations=Array.from(new Set(selected.map(a=>a.icao).filter(code=>/^[A-Z0-9]{4}$/.test(code))))
  if(!stations.length){setWeatherLoading(false);return}
  const controller=new AbortController()
  setWeatherLoading(true);setWeatherError('')
  const ids=stations.join(',')
  const load=async(product:'metar'|'taf')=>{
   const response=await fetch('/api/aviation-weather?product='+product+'&ids='+ids,{signal:controller.signal})
   const payload=await response.json() as {data?:WeatherReport[];error?:string}
   if(!response.ok)throw new Error(payload.error||'Weather data request failed.')
   return payload.data||[]
  }
  Promise.all([load('metar'),load('taf')]).then(([metars,tafs])=>{
   setWeatherMetars(Object.fromEntries(metars.map(report=>[report.icaoId||'',report])))
   setWeatherTafs(Object.fromEntries(tafs.map(report=>[report.icaoId||'',report])))
  }).catch(error=>{if(error instanceof Error&&error.name!=='AbortError')setWeatherError(error.message||'Unable to load airport weather.')})
   .finally(()=>{if(!controller.signal.aborted)setWeatherLoading(false)})
  return ()=>controller.abort()
 },[section,airports.length,originAirport?.id,destinationAirport?.id,weatherRefresh])
 const directoryResults=useMemo(()=>{const q=directoryQuery.trim().toLowerCase();return airports.filter(a=>!q||[a.iata,a.icao,a.name,a.city,a.country].some(v=>v.toLowerCase().includes(q))).slice(0,80)},[airports,directoryQuery])
 const tabs=[{id:'route',label:'Route',icon:MapPin},{id:'airports',label:'Airports',icon:CloudSun},{id:'tracking',label:'Tracking',icon:Radio},{id:'journey',label:'Journey',icon:CalendarDays},{id:'weather',label:'Weather',icon:CloudSun}] as const
 return <section className="flightdeck">
  <div className="flightdeck-hero"><div className="flightdeck-hero-copy"><div className="flightdeck-kicker"><span className="flightdeck-live-dot"/> TIMESHiFT AVIATION WORKSPACE</div><h1>Flight Deck</h1><p>Plan the journey. Understand the route. Stay ahead of every time zone.</p><div className="flightdeck-tags"><span><Route size={13}/> Route intelligence</span><span><Clock3 size={13}/> Local-time aware</span><span><CloudSun size={13}/> Airport conditions</span></div></div><div className="flightdeck-hero-art"><div className="flightdeck-orbit orbit-one"/><div className="flightdeck-orbit orbit-two"/><Plane size={54} strokeWidth={1.15}/><span className="flightdeck-art-label">FLIGHT<br/>OPERATIONS</span></div></div>
  <div className="flightdeck-nav-row"><nav className="flightdeck-tabs" aria-label="Flight Deck sections">{tabs.map(tab=>{const Icon=tab.icon;return <button key={tab.id} className={section===tab.id?'active':''} onClick={()=>setSection(tab.id)}><Icon size={16}/>{tab.label}</button>})}</nav><button className="flightdeck-guide-button" onClick={()=>setShowGuide(true)} aria-label="How to use Flight Deck"><Info size={16}/><span>How to use</span></button></div>
  {section==='route'?<div className="flightdeck-content"><div className="flightdeck-section-heading"><div><div className="section-kicker">FLIGHT PLANNER · ROUTE INTELLIGENCE</div><h2>Plan a flight route</h2><p>Choose airports and departure time to calculate distance, local arrival time and route geography.</p></div><span className="flightdeck-step">01 / 05</span></div><div className="flightdeck-route-form flightdeck-route-edit-form"><AirportSearch label="FROM AIRPORT" value={from} airports={airports} onChange={setFrom}/><div className="flightdeck-route-arrow"><ArrowLeftRight size={17}/></div><AirportSearch label="TO AIRPORT" value={to} airports={airports} onChange={setTo}/><label className="flightdeck-date-field"><span><CalendarDays size={13}/> DEPARTURE DATE</span><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="flightdeck-time-field"><span><Clock3 size={13}/> LOCAL DEPARTURE</span><input type="time" value={departureTime} onChange={e=>setDepartureTime(e.target.value)}/></label></div>{loadingAirports&&<p className="flightdeck-data-status">Loading global large-airport directory…</p>}{airportError&&<p className="flightdeck-data-error">{airportError}</p>}<div className="flightdeck-section-heading flightdeck-route-results-heading"><div><div className="section-kicker">ROUTE RESULTS</div><h2>{originAirport?.city||originAirport?.name||'Origin'} to {destinationAirport?.city||destinationAirport?.name||'Destination'}</h2><p>Great-circle route between the selected large airports.</p></div></div>{originAirport&&destinationAirport?<><div className="flightdeck-route-stats"><article><span>GREAT-CIRCLE DISTANCE</span><strong>{Math.round(routeNm).toLocaleString()} <small>NM</small></strong><p>{Math.round(routeNm*1.852).toLocaleString()} kilometres</p></article><article><span>ORIGIN</span><strong>{originAirport.iata||originAirport.icao}</strong><p>{originAirport.name} · {originAirport.country}</p></article><article><span>DESTINATION</span><strong>{destinationAirport.iata||destinationAirport.icao}</strong><p>{destinationAirport.name} · {destinationAirport.country}</p></article></div><div className="flightdeck-time-summary"><div className="flightdeck-time-summary-head"><div><span>ESTIMATED FLIGHT TIME</span><strong>{Math.floor(estimatedDurationMinutes/60)}h {estimatedDurationMinutes%60}m</strong></div><span className="flightdeck-estimate-tag">PLANNING ESTIMATE</span></div><div className="flightdeck-time-columns"><article><span>DEPARTURE · {originAirport.iata||originAirport.icao}</span><strong>{departureLocal?.time||'—'}</strong><b>{departureLocal?.date||'—'}</b><small>{originZone} · {departureLocal?.offset||'—'}</small></article><div className="flightdeck-time-arrow"><ArrowLeftRight size={18}/><small>+ {Math.floor(estimatedDurationMinutes/60)}h {estimatedDurationMinutes%60}m</small></div><article><span>ARRIVAL · {destinationAirport.iata||destinationAirport.icao}</span><strong>{arrivalLocal?.time||'—'}</strong><b>{arrivalLocal?.date||'—'}</b><small>{destinationZone} · {arrivalLocal?.offset||'—'}</small></article></div><p>Arrival date is calculated in the destination's local time. Estimated duration uses great-circle distance and a generic cruise-speed assumption; actual flight times and routes vary.</p></div><div className="flightdeck-route-map" ref={routeMapElement} aria-label="Interactive map showing the great-circle route between selected airports"/><p className="flightdeck-route-note">The line shows the shortest path over the Earth's surface, not an airline's actual flight track. Actual routes may differ due to airspace, weather and operational restrictions.</p></>:<p className="flightdeck-data-status">Airport details are still loading. Please wait for the airport directory.</p>}<div className="flightdeck-form-footer"><button className="flightdeck-advanced" onClick={()=>setSection('route')}>Edit route</button><button className="flightdeck-primary" onClick={()=>{setJourneyStops([from,to]);setSection('journey')}}>Continue to journey <ArrowUpRight size={16}/></button></div></div>:section==='weather'?<div className="flightdeck-content"><div className="flightdeck-section-heading"><div><div className="section-kicker">AIRPORT WEATHER INTELLIGENCE</div><h2>Conditions at your airports</h2><p>Latest METAR observations and Terminal Aerodrome Forecasts from AviationWeather.gov.</p></div><button className="flightdeck-weather-refresh" onClick={()=>setWeatherRefresh(v=>v+1)} disabled={weatherLoading}><RotateCcw size={14}/> {weatherLoading?'Updating…':'Refresh'}</button></div><div className="flightdeck-weather-source"><span className="flightdeck-live-dot"/> Aviation weather feed <span>Worldwide station coverage · Provider updates vary by airport</span></div>{weatherError&&<p className="flightdeck-data-error">{weatherError}</p>}<div className="flightdeck-weather-grid">{[originAirport,destinationAirport].filter((a):a is Airport=>Boolean(a)).map(airport=><WeatherAirportCard key={airport.id} airport={airport} metar={weatherMetars[airport.icao]} taf={weatherTafs[airport.icao]} loading={weatherLoading||loadingAirports} error={weatherError}/>)}</div>{!originAirport||!destinationAirport?<p className="flightdeck-data-status">Select both departure and arrival airports in Route to view their weather.</p>:null}<p className="flightdeck-weather-disclaimer">METAR is an observed airport weather report; TAF is an aerodrome forecast, not a guarantee of conditions at your planned flight time. Always check official briefings and NOTAMs before operating a flight.</p><div className="flightdeck-form-footer"><button className="flightdeck-advanced" onClick={()=>setSection('route')}>Edit route</button><button className="flightdeck-primary" onClick={()=>setSection('route')}>Back to route <ArrowUpRight size={16}/></button></div></div>:section==='airports'?<div className="flightdeck-content"><div className="flightdeck-section-heading"><div><div className="section-kicker">AIRPORT INTELLIGENCE</div><h2>Explore an airport</h2><p>Airport details and live aircraft reported within 100 nautical miles.</p></div><span className="flightdeck-step">AIRPORTS</span></div><div className="flightdeck-directory-search"><Search size={16}/><input value={directoryQuery} onChange={e=>setDirectoryQuery(e.target.value)} placeholder="Find airport by name, city, country, IATA or ICAO"/>{directoryQuery&&<button type="button" className="flightdeck-directory-clear" onClick={()=>setDirectoryQuery('')} aria-label="Clear airport search"><X size={15}/></button>}</div>{directoryQuery.trim()&&<div className="flightdeck-directory-list flightdeck-intel-picker">{directoryResults.slice(0,12).map(a=><button className={(a.iata||a.icao)===selectedAirportCode?'selected':''} key={a.id} onClick={()=>{setSelectedAirportCode(a.iata||a.icao);setDirectoryQuery('')}}><span className="flightdeck-directory-code">{a.iata||a.icao}</span><span><b>{a.name}</b><small>{[a.city,a.country].filter(Boolean).join(', ')} · {a.icao}</small></span><ArrowUpRight size={15}/></button>)}{!loadingAirports&&!directoryResults.length&&<p>No large airports match that search.</p>}</div>}{airportError&&<p className="flightdeck-data-error">{airportError}</p>}{intelligenceAirport&&<><div className="flightdeck-intel-profile"><div className="flightdeck-intel-profile-head"><div><span className="flightdeck-directory-code">{intelligenceAirport.iata||intelligenceAirport.icao}</span><h3>{intelligenceAirport.name}</h3><p>{[intelligenceAirport.city,intelligenceAirport.country].filter(Boolean).join(', ')}</p></div><span className="flightdeck-intel-kind">LARGE AIRPORT</span></div><div className="flightdeck-intel-metrics"><div><small>IATA</small><strong>{intelligenceAirport.iata||'—'}</strong></div><div><small>ICAO</small><strong>{intelligenceAirport.icao||'—'}</strong></div><div><small>ELEVATION</small><strong>{intelligenceAirport.elevationFt==null?'—':intelligenceAirport.elevationFt.toLocaleString()+' ft'}</strong></div><div><small>TIME ZONE</small><strong>{airportZone(intelligenceAirport)}</strong></div><div><small>LATITUDE</small><strong>{intelligenceAirport.lat.toFixed(4)}°</strong></div><div><small>LONGITUDE</small><strong>{intelligenceAirport.lon.toFixed(4)}°</strong></div><div><small>SCHEDULED SERVICE</small><strong>{intelligenceAirport.scheduled?'Yes':'No'}</strong></div></div></div><div className="flightdeck-intel-aircraft-head"><div><div className="section-kicker">LIVE AIRSPACE</div><h3>Aircraft nearby</h3><p>ADS-B reports within 100 NM of {intelligenceAirport.iata||intelligenceAirport.icao}.</p></div><button className="flightdeck-weather-refresh" onClick={()=>setAircraftRefresh(v=>v+1)} disabled={aircraftLoading}><RotateCcw size={14}/>{aircraftLoading?'Updating…':'Refresh'}</button></div>{aircraftError?<div className="flightdeck-weather-empty">{aircraftError}</div>:aircraftLoading?<div className="flightdeck-weather-empty">Loading nearby aircraft from adsb.lol…</div>:<><div className="flightdeck-intel-count"><strong>{nearbyAircraft.length}</strong> aircraft currently reported in this area <span>{aircraftUpdatedAt?'Updated '+aircraftUpdatedAt.toLocaleTimeString():''}</span></div><div className="flightdeck-intel-table-wrap"><table className="flightdeck-intel-table"><thead><tr><th>CALLSIGN</th><th>ALTITUDE</th><th>GROUND SPEED</th><th>HEADING</th><th>VERTICAL RATE</th></tr></thead><tbody>{nearbyAircraft.slice(0,30).map((aircraft,index)=><tr key={String(aircraft.hex||index)}><td><strong>{aircraft.flight?.trim()||aircraft.hex||'Unknown'}</strong><small>{aircraft.hex||''}</small></td><td>{aircraft.alt_baro==='ground'?'Ground':aircraft.alt_baro==null?'—':Number(aircraft.alt_baro).toLocaleString()+' ft'}</td><td>{aircraft.gs==null?'—':Math.round(Number(aircraft.gs))+' kt'}</td><td>{aircraft.track==null?'—':Math.round(Number(aircraft.track))+'°'}</td><td>{aircraft.baro_rate==null?'—':Math.round(Number(aircraft.baro_rate))+' ft/min'}</td></tr>)}</tbody></table>{nearbyAircraft.length===0&&<p className="flightdeck-weather-empty">No aircraft were returned for this 100 NM search. ADS-B receiver coverage can be sparse, aircraft may be blocked from public feeds, or the area may genuinely be quiet. Try refreshing or selecting a nearby airport.</p>}</div></>}<p className="flightdeck-weather-disclaimer">Live aircraft data is crowdsourced ADS-B/MLAT surveillance, not an airline operations feed. Aircraft may be missing, delayed or shown without a callsign. This does not confirm flight schedules, delays, cancellations, gates or terminals. Data: adsb.lol (ODbL 1.0).</p></>}</div>:section==='journey'?<div className="flightdeck-content"><div className="flightdeck-section-heading"><div><div className="section-kicker">MULTI-LEG JOURNEY</div><h2>Build your complete journey</h2><p>Add stopovers and see estimated flight and layover times across the trip.</p></div><span className="flightdeck-step">03 / 05</span></div><div className="flightdeck-journey-settings"><label>Layover between flights<select value={layoverMinutes} onChange={e=>setLayoverMinutes(Number(e.target.value))}><option value={60}>1 hour</option><option value={90}>1 hour 30 minutes</option><option value={120}>2 hours</option><option value={180}>3 hours</option><option value={240}>4 hours</option><option value={360}>6 hours</option></select></label><span>First departure: {date} · {departureTime} ({originZone})</span></div><div className="flightdeck-journey-stops">{journeyStops.map((code,index)=>{const airport=airports.find(a=>(a.iata||a.icao)===code);return <div className="flightdeck-journey-stop" key={index}><span className="flightdeck-stop-number">{index+1}</span><div><b>{airport?.city||airport?.name||code}</b><small>{airport?.name||'Airport'} · {code}</small></div>{index>0&&index<journeyStops.length-1?<button onClick={()=>setJourneyStops(v=>v.filter((_,i)=>i!==index))} aria-label="Remove stop"><X size={15}/></button>:<span className="flightdeck-stop-kind">{index===0?'ORIGIN':'DESTINATION'}</span>}</div>})}</div><div className="flightdeck-add-stop"><AirportSearch label="ADD A STOP / CONNECTION AIRPORT" value="" airports={airports.filter(a=>!journeyStops.includes(a.iata||a.icao))} onChange={code=>setJourneyStops(v=>[...v.slice(0,-1),code,v[v.length-1]])}/></div><div className="flightdeck-journey-timeline"><div className="flightdeck-journey-total"><span>JOURNEY OVERVIEW</span><strong>{journeyStops.length-1} flight legs · {(journeyStops.length-2)*layoverMinutes/60}h layovers</strong><small>Layover estimates are planning placeholders; allow extra time for immigration, terminal changes and separate tickets.</small></div>{journeyStops.slice(0,-1).map((code,index)=>{const a=airports.find(x=>(x.iata||x.icao)===code);const b=airports.find(x=>(x.iata||x.icao)===journeyStops[index+1]);if(!a||!b)return null;const mins=Math.max(0,Math.round(airportDistanceNm(a,b)*1.852/850*60)+30);return <div className="flightdeck-journey-leg" key={index}><div className="flightdeck-journey-leg-head"><span>FLIGHT {index+1}</span><b>{code} → {journeyStops[index+1]}</b><strong>{Math.floor(mins/60)}h {mins%60}m</strong></div><p>{a.city||a.name} to {b.city||b.name} · {Math.round(airportDistanceNm(a,b)).toLocaleString()} NM</p>{index<journeyStops.length-2&&<div className="flightdeck-layover"><Clock3 size={14}/> Layover at {b.city||b.name}: {Math.floor(layoverMinutes/60)}h {layoverMinutes%60}m</div>}</div>})}</div><div className="flightdeck-form-footer"><button className="flightdeck-advanced" onClick={()=>{setJourneyStops([from,to]);setSection('route')}}>Reset journey</button><button className="flightdeck-primary" onClick={()=>setSection('route')}>View first route <ArrowUpRight size={16}/></button></div></div>:<div className="flightdeck-placeholder"><span className="flightdeck-placeholder-icon">{section==='tracking'?<Radio/>:<CalendarDays/>}</span><div className="section-kicker">FLIGHT DECK MODULE</div><h2>{tabs.find(t=>t.id===section)?.label}</h2><p>This workspace is reserved for the next build stage. Your Flight Deck navigation and layout are ready.</p><button className="flightdeck-primary" onClick={()=>setSection('route')}>Back to route planner</button></div>}
  {showGuide&&<div className="flightdeck-guide-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowGuide(false)}}><section className="flightdeck-guide-dialog" role="dialog" aria-modal="true" aria-labelledby="flightdeck-guide-title"><button className="flightdeck-guide-close" onClick={()=>setShowGuide(false)} aria-label="Close guide">×</button><div className="section-kicker">TIMESHIFT FLIGHT DECK GUIDE</div><h2 id="flightdeck-guide-title">How to use each feature</h2><p className="flightdeck-guide-intro">A quick guide to the Flight Deck tools, what they calculate and where their data comes from.</p><div className="flightdeck-guide-sections"><article><b>01 · Route</b><p>Choose departure and arrival airports, a departure date and local departure time. Select Build flight plan. The time entered is local to the departure airport.</p></article><article><b>03 · Airports</b><p>Search and select a large airport to view codes, coordinates, elevation and timezone. Nearby aircraft are public ADS-B reports within 100 nautical miles. Ground and airborne reports are not confirmed takeoffs or landings; coverage varies by receiver.</p></article><article><b>04 · Tracking</b><p>Live flight-number tracking and airline delay or cancellation information are not connected yet. Nearby ADS-B aircraft are available in Airports.</p></article><article><b>05 · Journey</b><p>Build a multi-leg route by adding connection airports and choosing a layover allowance. Flight durations and layovers are estimates, not confirmed connections.</p></article><article><b>06 · Weather</b><p>View METAR observations and TAF forecasts for selected departure and arrival airports. METAR describes observed conditions; TAF is a forecast. Always check official operational briefings.</p></article></div><div className="flightdeck-guide-footer"><span>Airport directory: OurAirports · Aircraft: adsb.lol · Weather: AviationWeather.gov</span><button className="flightdeck-primary" onClick={()=>setShowGuide(false)}>Got it</button></div></section></div>}
 </section>
}


type AuthUser = { id: string; name: string; email: string };
function AuthWidget(){
  const [user,setUser]=useState<AuthUser|null>(null);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [open,setOpen]=useState(false);
  const [view,setView]=useState<'login'|'signup'>('login');
  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [verificationPending,setVerificationPending]=useState(false);
  const [profileOpen,setProfileOpen]=useState(false);
  const [profileView,setProfileView]=useState<'menu'|'name'|'delete'>('menu');
  const [editName,setEditName]=useState('');
  const [deletePassword,setDeletePassword]=useState('');
  const [confirmDelete,setConfirmDelete]=useState(false);
  const initialPromptShown=useRef(false);
  const resetDeleteConfirmation=()=>{setDeletePassword('');setConfirmDelete(false);setError('');};

  const resendVerification=async()=>{
    setBusy(true);setError('');setNotice('');
    try{
      const response=await fetch('/api/auth/send-verification-email',{
        method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email,callbackURL:`${window.location.origin}/verify-email`}),
      });
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data?.message||data?.error||'Unable to resend the verification email.');
      setNotice('A new verification link has been sent.');
    }catch(err){setError(err instanceof Error?err.message:'Unable to resend the verification email.');}
    finally{setBusy(false);}
  };

  useEffect(()=>{
    if(!notice)return;
    const timer=window.setTimeout(()=>setNotice(''),3500);
    return()=>window.clearTimeout(timer);
  },[notice]);

  useEffect(()=>{
    if(!loading&&!user&&!initialPromptShown.current){
      initialPromptShown.current=true;
      setOpen(true);
    }
  },[loading,user]);

  useEffect(()=>{
    let active=true;
    fetch('/api/auth/get-session',{credentials:'include'})
      .then(async response=>response.ok?response.json():null)
      .then(data=>{if(active)setUser(data?.user??null)})
      .catch(()=>{if(active)setError('Account service is temporarily unavailable.')})
      .finally(()=>{if(active)setLoading(false)});
    return()=>{active=false};
  },[]);

  const submit=async(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();setBusy(true);setError('');setNotice('');
    try{
      const response=await fetch(view==='login'?'/api/auth/sign-in/email':'/api/auth/sign-up/email',{
        method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(view==='login'?{email,password,callbackURL:`${window.location.origin}/verify-email`}:{name,email,password,callbackURL:`${window.location.origin}/verify-email`}),
      });
      const data=await response.json().catch(()=>({}));
      if(!response.ok){
        const message=data?.message||data?.error||'Unable to complete your request. Please try again.';
        if(view==='login'&&(response.status===403||String(message).toLowerCase().includes('verify'))){
          setVerificationPending(true);
          setError('Please verify your email address. We can send you a fresh verification link.');
        }else setError(message);
        return;
      }
      if(view==='signup'){
        setVerificationPending(true);
        setPassword('');
        setError('');
        setNotice('Verification email sent. Check your inbox.');
        return;
      }
      if(data?.user)setUser(data.user);
      else{
        const sessionResponse=await fetch('/api/auth/get-session',{credentials:'include'});
        const sessionData=await sessionResponse.json().catch(()=>null);
        setUser(sessionData?.user??null);
      }
      setOpen(false);setPassword('');setVerificationPending(false);setNotice('Welcome back.');
    }catch{setError('Could not reach the account service. Please try again.');}
    finally{setBusy(false);}
  };

  const updateProfileName=async(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();setBusy(true);setError('');
    try{
      const response=await fetch('/api/auth/update-user',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:editName.trim()})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data?.message||data?.error||'Unable to update your name.');
      setUser(data?.user??{...user!,name:editName.trim()});setProfileView('menu');setNotice('Profile name updated.');
    }catch(err){setError(err instanceof Error?err.message:'Unable to update your name.');}
    finally{setBusy(false);}
  };
  const requestPasswordReset=async()=>{
    if(!user)return;setBusy(true);setError('');
    try{
      const response=await fetch('/api/auth/request-password-reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:user.email,redirectTo:`${window.location.origin}/reset-password`})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data?.message||data?.error||'Unable to send password reset email.');
      setNotice('Password reset link sent to your email.');setProfileOpen(false);
    }catch(err){setError(err instanceof Error?err.message:'Unable to send password reset email.');}
    finally{setBusy(false);}
  };
  const deleteAccount=async(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();if(!confirmDelete)return;setBusy(true);setError('');
    try{
      const response=await fetch('/api/auth/delete-user',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:deletePassword})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data?.message||data?.error||'Unable to delete account. Check your password.');
      setUser(null);setProfileOpen(false);resetDeleteConfirmation();setProfileView('menu');setNotice('Your account has been deleted.');
    }catch(err){setError(err instanceof Error?err.message:'Unable to delete account.');}
    finally{setBusy(false);}
  };

  const logout=async()=>{
    setBusy(true);setError('');
    try{
      const response=await fetch('/api/auth/sign-out',{method:'POST',credentials:'include'});
      if(!response.ok)throw new Error('Sign out failed');
      setUser(null);setNotice('You have been signed out.');setProfileOpen(false);resetDeleteConfirmation();setProfileView('menu');
    }catch{setError('Unable to sign out. Please try again.');}
    finally{setBusy(false);}
  };

  return <div className="auth-widget">
    {user?<div className="auth-user" style={{position:'relative'}}>
      <button type="button" className="auth-open-btn" onClick={()=>{setProfileOpen(v=>!v);setProfileView('menu');setError('')}} aria-expanded={profileOpen}><span className="auth-avatar"><UserRound size={15}/></span><span className="auth-user-name">{user.name||user.email}</span></button>
      {profileOpen&&<div className="auth-dialog" style={{position:'absolute',right:0,top:'calc(100% + 12px)',zIndex:60,width:'min(340px, calc(100vw - 32px))',maxHeight:'min(80vh,620px)',overflowY:'auto',padding:22,borderRadius:22,boxShadow:'0 24px 64px rgba(0,0,0,.42)',textAlign:'left'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,marginBottom:16}}>
          <div><div className="section-kicker">ACCOUNT SETTINGS</div><p className="auth-subtitle" style={{margin:'7px 0 0',fontSize:13,overflowWrap:'anywhere'}}>{user.email}</p></div>
          <button type="button" className="auth-action" onClick={()=>setProfileOpen(false)} aria-label="Close account settings"><X size={17}/></button>
        </div>
        {profileView==='menu'?<div style={{display:'grid',gap:8}}>
          <button type="button" className="auth-action" style={{display:'flex',alignItems:'center',gap:10,padding:'12px 10px',textAlign:'left'}} onClick={()=>{setEditName(user.name);setProfileView('name')}}><Pencil size={16}/> Edit name</button>
          <button type="button" className="auth-action" style={{display:'flex',alignItems:'center',gap:10,padding:'12px 10px',textAlign:'left'}} onClick={requestPasswordReset} disabled={busy}><KeyRound size={16}/> {busy?'Sending…':'Reset password'}</button>
          <div style={{height:1,background:'rgba(148,163,184,.18)',margin:'5px 0'}}/>
          <button type="button" className="auth-action" style={{display:'flex',alignItems:'center',gap:10,padding:'12px 10px',textAlign:'left',color:'#f08b91'}} onClick={()=>{resetDeleteConfirmation();setProfileView('delete')}}><Trash2 size={16}/> Delete account</button>
          <button type="button" className="auth-action" style={{display:'flex',alignItems:'center',gap:10,padding:'12px 10px',textAlign:'left'}} onClick={logout} disabled={busy}><LogOut size={16}/> Sign out</button>
        </div>:profileView==='name'?<form className="auth-form" onSubmit={updateProfileName}>
          <h3 style={{margin:'4px 0 2px',fontSize:18}}>Edit your name</h3><p className="auth-subtitle" style={{margin:'0 0 10px'}}>This is how your name appears in TimeShift.</p>
          <label>Display name<input value={editName} onChange={e=>setEditName(e.target.value)} required minLength={2}/></label>
          {error&&<p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy?'Saving…':'Save changes'}</button>
          <button type="button" className="auth-action" onClick={()=>setProfileView('menu')}>Cancel</button>
        </form>:<form className="auth-form" onSubmit={deleteAccount}>
          <div style={{display:'flex',alignItems:'center',gap:10,margin:'2px 0 4px',color:'#f08b91'}}><span style={{display:'grid',placeItems:'center',width:34,height:34,borderRadius:10,background:'rgba(190,55,67,.16)'}}><Trash2 size={17}/></span><h3 style={{margin:0,fontSize:18,color:'inherit'}}>Delete account</h3></div>
          <div style={{display:'flex',gap:10,alignItems:'flex-start',padding:13,borderRadius:12,background:'rgba(190,55,67,.12)',border:'1px solid rgba(225,107,112,.28)',color:'#f4b4b8',fontSize:13,lineHeight:1.55}}>
            <ShieldAlert size={18} style={{flexShrink:0,marginTop:1}}/><span>This permanently deletes your TimeShift account and saved preferences. This action cannot be undone.</span>
          </div>
          <label style={{display:'grid',gap:7}}>Confirm your password<input type="password" autoComplete="new-password" name="account-delete-confirmation" value={deletePassword} onChange={e=>setDeletePassword(e.target.value)} required placeholder="Enter your password"/></label>
          <label style={{display:'flex',flexDirection:'row',alignItems:'flex-start',gap:11,padding:'13px 14px',border:'1px solid rgba(148,163,184,.22)',borderRadius:11,cursor:'pointer',fontSize:13,lineHeight:1.5}}>
            <input type="checkbox" checked={confirmDelete} onChange={e=>setConfirmDelete(e.target.checked)} style={{appearance:'auto',accentColor:'#d34b58',width:18,height:18,minWidth:18,flex:'0 0 18px',margin:'3px 0 0',padding:0}}/>
            <span style={{display:'block',flex:1,minWidth:0}}>I understand that my account will be permanently deleted.</span>
          </label>
          {error&&<p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={busy||!confirmDelete} style={{background:'linear-gradient(135deg,#b83b49,#96313d)',opacity:busy||!confirmDelete?.65:1,marginTop:3}}>{busy?'Deleting account…':'Permanently delete account'}</button>
          <button type="button" className="auth-action" onClick={()=>{setProfileView('menu');resetDeleteConfirmation()}}>Cancel</button>
        </form>}
      </div>}
    </div>
    :<button type="button" className="auth-open-btn" onClick={()=>{setView('login');setOpen(true);setError('')}} disabled={loading}><UserRound size={15}/>{loading?'Checking…':'Log in'}</button>}
    {notice&&!open&&<span className="auth-notice">{notice}</span>}
    {open&&<div className="auth-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
      <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button type="button" className="auth-close" onClick={()=>setOpen(false)} aria-label="Close">×</button>
        <div className="auth-dialog-mark"><Globe2 size={22}/></div>
        <div className="section-kicker">YOUR TIMESHiFT ACCOUNT</div>
        <h2 id="auth-title">{verificationPending?'Check your email':view==='login'?'Welcome back':'Create your account'}</h2>
        <p className="auth-subtitle">{verificationPending?'We sent a secure verification link to '+email+'. Open it to activate your TimeShift account.':view==='login'?'Sign in to access your saved TimeShift settings.':'Save your preferences and access them across devices.'}</p>
        {!verificationPending&&<div className="auth-tabs"><button type="button" className={view==='login'?'active':''} onClick={()=>{setView('login');setError('')}}>Log in</button><button type="button" className={view==='signup'?'active':''} onClick={()=>{setView('signup');setVerificationPending(false);setError('')}}>Create account</button></div>}
        {!verificationPending&&<form onSubmit={submit} className="auth-form">
          {view==='signup'&&<label>Full name<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required minLength={2} placeholder="Your name"/></label>}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com"/></label>
          <label>Password<input type="password" autoComplete={view==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} placeholder="At least 8 characters"/></label>
          {error&&<p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy?'Please wait…':view==='login'?'Log in':'Create account'} <LogIn size={15}/></button>
          {view==='login'&&<button type="button" className="auth-action" onClick={()=>{setVerificationPending(true);setError('')}}>Resend verification email</button>}
        </form>}
        {verificationPending&&<div className="auth-form"><button className="auth-submit" type="button" onClick={resendVerification} disabled={busy}>{busy?'Sending…':'Resend verification email'}</button><button type="button" className="auth-action" onClick={()=>{setVerificationPending(false);setView('login');setError('')}}>Back to log in</button></div>}
        {error&&verificationPending&&<p className="auth-error" role="alert">{error}</p>}
        <button type="button" className="auth-action" style={{display:'flex',justifyContent:'center',width:'100%',marginTop:16,padding:'11px 12px',border:'1px solid rgba(148,163,184,.22)',borderRadius:9,color:'#b9c9df',fontSize:12,fontWeight:700}} onClick={()=>{setOpen(false);setPassword('');setError('');setVerificationPending(false)}}>Continue as guest <ArrowUpRight size={15}/></button>
        <p className="auth-guest-note">You can use TimeShift without an account. Sign in any time to sync your saved preferences.</p>
      </section>
    </div>}
  </div>
}

function ResetPasswordPage(){
  const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [done,setDone]=useState(false);
  const token=new URLSearchParams(window.location.search).get('token')||'';
  const submit=async(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();setError('');if(password.length<8){setError('Use at least 8 characters.');return;}if(password!==confirm){setError('Passwords do not match.');return;}if(!token){setError('Invalid reset link. Request a new one.');return;}setBusy(true);try{const response=await fetch('/api/auth/reset-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({newPassword:password,token})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data?.message||data?.error||'Reset link expired. Request a new one.');setDone(true);}catch(err){setError(err instanceof Error?err.message:'Unable to reset password.');}finally{setBusy(false);}};
  return <main className="page" style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24}}><section className="auth-dialog" style={{width:'min(100%,460px)'}}><div className="auth-dialog-mark"><KeyRound size={22}/></div><div className="section-kicker">TIMESHIFT ACCOUNT</div><h2>{done?'Password updated':'Reset your password'}</h2>{done?<><p className="auth-subtitle">Your password has been changed. You can now log in with your new password.</p><a className="auth-submit" href="/" style={{display:'flex',justifyContent:'center',textDecoration:'none',marginTop:20}}>Continue to log in</a></>:<form className="auth-form" onSubmit={submit}><label>New password<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Confirm new password<input type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>{error&&<p className="auth-error" role="alert">{error}</p>}<button className="auth-submit" type="submit" disabled={busy}>{busy?'Updating…':'Update password'}</button></form>}</section></main>;
}
