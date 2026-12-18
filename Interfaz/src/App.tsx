import Prevision from './Prevision'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const icons: Record<string, ReactNode> = {
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="currentColor" stroke="none"/>,
  chat: <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>,
  chart: <><path d="M3 3v18h18M7 16v-4m5 4V8m5 8V5"/></>,
  book: <><path d="M12 7v14M3 4h4a5 5 0 0 1 5 3 5 5 0 0 1 5-3h4v14h-4a5 5 0 0 0-5 3 5 5 0 0 0-5-3H3z"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  spark: <><path d="M12 2c.8 6 3.2 8.2 9 10-5.8 1.8-8.2 4-9 10-.8-6-3.2-8.2-9-10 5.8-1.8 8.2-4 9-10ZM20 2v5m-2.5-2.5h5"/></>,
  reset: <><path d="M3 12a9 9 0 1 1 2.8 6.5M3 4v8h8"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  up: <path d="M12 19V5m-6 6 6-6 6 6"/>,
  people: <><circle cx="9" cy="7" r="3"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 4a3 3 0 0 1 0 6m5 11v-2a5 5 0 0 0-4-5"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  shield: <><path d="M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/></>,
  flag: <><path d="M5 22V3m0 1c5-4 9 4 14 0v11c-5 4-9-4-14 0"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  layout: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></>,
  qr: <><path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h3v3h3v3m-6-3v3m6-6v-2M12 3v3m0 4v2m-9 0h4m3 0v3m2 4v2"/><path d="M6 6h.01M18 6h.01M6 18h.01"/></>,
  inbox: <><path d="M4 13 7 5h10l3 8v6H4z"/><path d="M4 13h5l1.5 2h3l1.5-2h5"/></>,
  wave: <path d="M2 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>,
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">{icons[name]}</svg>
}

type Station = { name: string; flag: number | null; sea: number; care: number; rescue: number; base: number }
const catalog: Record<string, Station[]> = {
  Santander: [
    {name:'Puesto 01', flag:2, sea:2, care:4, rescue:1, base:2},
    {name:'Puesto 02', flag:1, sea:2, care:3, rescue:0, base:3},
    {name:'Puesto 03', flag:1, sea:1, care:2, rescue:0, base:3},
    {name:'Puesto 04', flag:0, sea:1, care:1, rescue:0, base:2},
  ],
  'Ribamontán al Mar': [
    {name:'Puesto 01', flag:1, sea:3, care:3, rescue:1, base:2},
    {name:'Puesto 02', flag:0, sea:1, care:2, rescue:0, base:3},
    {name:'Puesto 03', flag:1, sea:2, care:3, rescue:0, base:3},
  ],
  'San Vicente de la Barquera': [
    {name:'Puesto 01', flag:2, sea:3, care:2, rescue:1, base:2},
    {name:'Puesto 02', flag:1, sea:1, care:2, rescue:0, base:2},
    {name:'Puesto 03', flag:null, sea:0, care:0, rescue:0, base:2},
  ],
}
const demoDate = '2026-08-15'
const nav = [{id:'chat', label:'Central de coordinación', icon:'chat'}, {id:'forecast', label:'Previsión', icon:'calendar'}, {id:'risk', label:'Índice de riesgo', icon:'chart'}, {id:'citizen', label:'Apoyo ciudadano', icon:'qr'}, {id:'about', label:'Metodología', icon:'book'}] as const
type View = typeof nav[number]['id']
const flagNames = ['Verde', 'Amarilla', 'Roja']
const seaNames = ['Llana', 'Rizada', 'Marejadilla', 'Marejada']
const prompts = ['¿Qué puesto debo priorizar?', 'Explica el índice', 'Simular redistribución']
const panel = 'rounded-2xl border border-line bg-white shadow-[0_2px_4px_#1c253105]'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50'
const score = (s: Station) => s.flag === null ? null : 15 * s.flag + 10 * s.sea + Math.min(s.care * 4, 20) + Math.min(s.rescue * 15, 20)
const displayDate = (date: string) => date ? new Intl.DateTimeFormat('es-ES', { dateStyle:'long', timeZone:'UTC' }).format(new Date(`${date}T00:00:00Z`)) : 'Sin fecha'
const level = (n: number | null) => n === null ? ['Sin datos','bg-slate-100 text-slate-700'] : n >= 70 ? ['Alto','bg-red-50 text-red-800'] : n >= 40 ? ['Medio','bg-amber-50 text-amber-900'] : ['Bajo','bg-emerald-50 text-emerald-800']
function Risk({ value }: { value: number | null }) {
  const [label, color] = level(value)
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}><span className="size-1.5 rounded-full bg-current"/>{label}</span>
}

type Source = { id: string; beach: string; access: string }
type Report = { id: string; source: Source; at: Date; kind: string; flag: string; sea: string; crowd: string; sample?: boolean }
const qrSources: Record<string, Source[]> = {
  Santander: [
    { id:'SAN-01', beach:'El Sardinero', access:'Acceso principal' },
    { id:'SAN-02', beach:'La Magdalena', access:'Acceso del paseo' },
  ],
  'Ribamontán al Mar': [
    { id:'RIB-01', beach:'Somo', access:'Acceso principal' },
    { id:'RIB-02', beach:'Loredo', access:'Acceso del paseo' },
  ],
  'San Vicente de la Barquera': [
    { id:'SVB-01', beach:'Merón', access:'Acceso principal' },
    { id:'SVB-02', beach:'El Rosal', access:'Entrada señalizada' },
  ],
}
const reportKinds = ['Condiciones del mar', 'Afluencia en la playa', 'Señalización y bandera', 'Acceso u obstáculo', 'Limpieza o residuos']
const reportTime = new Intl.DateTimeFormat('es-ES', { hour:'2-digit', minute:'2-digit', timeZone:'Europe/Madrid' })
const fieldStyle = 'min-h-11 w-full rounded-lg border border-[#8995a3] bg-white px-3 text-sm text-ink'

function initialReports() {
  const now = Date.now()
  return Object.fromEntries(Object.entries(qrSources).map(([town, sources]) => [town, [
    { id:`${sources[0].id}-E1`, source:sources[0], at:new Date(now - 4 * 60_000), kind:reportKinds[0], flag:'Amarilla', sea:'Marejadilla', crowd:'Alta', sample:true },
    { id:`${sources[1].id}-E2`, source:sources[1], at:new Date(now - 16 * 60_000), kind:reportKinds[1], flag:'Verde', sea:'Rizada', crowd:'Media', sample:true },
  ]]))
}

function ReportField({ label, name, icon, options, required = false }: { label: string; name: string; icon: string; options: string[]; required?: boolean }) {
  return <label className="min-w-0"><span className="mb-1.5 block text-sm font-bold">{label}</span>
    <span className="relative block">
      <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-accent"><Icon name={icon} size={17}/></span>
      <select className={`${fieldStyle} appearance-none rounded-xl pr-8 pl-9`} name={name} defaultValue="" required={required}>
        <option value="" disabled={required}>{required ? 'Selecciona una opción' : 'Sin observar'}</option>
        {options.map(option => <option key={option}>{option}</option>)}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-muted"><Icon name="down" size={15}/></span>
    </span>
  </label>
}

function CoastArtwork() {
  return <svg aria-hidden="true" viewBox="0 0 275 204" fill="none" className="pointer-events-none absolute right-0 bottom-0 h-[94%] w-[55%] max-w-75 [mask-image:linear-gradient(to_right,transparent,black_26%)] max-[479px]:opacity-20" preserveAspectRatio="xMaxYMax meet">
    <circle cx="203" cy="80" r="63" fill="#F5A19C"/>
    <circle cx="203" cy="80" r="77" stroke="#F5A19C" strokeOpacity=".55"/>
    <path d="M57 145c46-38 76-37 112-13 28 18 69 20 106-10v82H57z" fill="#E76E76"/>
    <path d="M0 185c43 3 49-29 98-34 47-5 73 27 114 12 24-8 41-24 63-24v65H0z" fill="#FBDAD0"/>
    <path d="M70 204c42-25 67-27 108-15 35 10 59-11 97-20v35z" fill="#F6ADA7"/>
    <path d="M146 164c46 15 65 2 93-10m-101 18c44 15 67 9 91-1" stroke="#FFF5EC" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M48 63h23m-15-8h30M220 33h17m-9-7h25" stroke="#FFEEE7" strokeWidth="1.6" strokeLinecap="round"/>
    <path d="M206 135l9 35" stroke="#782036" strokeWidth="3" strokeLinecap="round"/>
    <path d="M174 144c4-24 39-35 57-17z" fill="#FFF3E7" stroke="#782036" strokeWidth="1.5"/>
    <path d="M188 140c1-7 6-15 13-18 8 0 15 5 19 8z" fill="#C73C51"/>
    <g transform="translate(102 31) rotate(-8 36 60)">
      <path d="M36 83v58" stroke="#69152D" strokeWidth="7" strokeLinecap="round"/>
      <rect x="6" y="8" width="74" height="83" rx="11" fill="#69152D"/>
      <rect x="0" y="0" width="74" height="83" rx="11" fill="#FFF6ED" stroke="#782036" strokeWidth="2"/>
      <path d="M13 19V12h8m32 0h8v7m0 27v7h-8m-32 0h-8v-7" stroke="#CE5160" strokeWidth="2" strokeLinecap="round"/>
      <path d="M21 19h11v11H21zm21 0h11v11H42zM21 36h11v11H21zm21 0h4v4h7v7h-7m-8-24v6m0 9v7" stroke="#782036" strokeWidth="2"/>
      <path d="M31 67h12m-6-6v12" stroke="#B51D34" strokeWidth="3" strokeLinecap="round"/>
    </g>
  </svg>
}

function CitizenPanel({ town, reports, onReceive }: { town: string; reports: Report[]; onReceive: (report: Report) => void }) {
  const sources = qrSources[town]
  const [sourceId, setSourceId] = useState(sources[0].id)
  const [sent, setSent] = useState('')
  const source = sources.find(item => item.id === sourceId) ?? sources[0]

  function submitReport(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const kind = String(form.get('kind') ?? '')
    if (!reportKinds.includes(kind)) return
    const id = `${source.id}-${reports.filter(report => !report.sample).length + 1}`
    onReceive({ id, source, at:new Date(), kind, flag:String(form.get('flag') ?? ''), sea:String(form.get('sea') ?? ''), crowd:String(form.get('crowd') ?? '') })
    e.currentTarget.reset()
    setSent(`Aviso ${id} recibido en la bandeja de la central de demostración.`)
  }

  return <div className="grid items-start gap-5 min-[1150px]:grid-cols-[minmax(0,1fr)_minmax(320px,0.85fr)]">
    <section className={`${panel} min-w-0 overflow-hidden`} aria-labelledby="citizen-form-title">
      <div className="relative isolate min-h-49 overflow-hidden bg-linear-to-br from-[#74152e] to-[#ab263d] px-5 py-6 text-white sm:px-6 sm:py-7">
        <CoastArtwork/>
        <div className="relative z-10 max-w-[21rem] min-[480px]:max-w-[57%]">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#67112a] px-2.5 py-1.5 text-xs font-extrabold tracking-wider uppercase"><Icon name="qr" size={14}/>Formulario de playa</p>
          <h2 id="citizen-form-title" className="mt-3 text-[clamp(1.85rem,3.25vw,2.65rem)] leading-[1.02] font-extrabold tracking-[-.045em]">¿Qué ves en la playa?</h2>
          <p className="mt-3 max-w-[25ch] text-sm leading-relaxed text-[#fff0eb]">Comparte lo que observas para ayudar a la central de socorrismo.</p>
        </div>
      </div>
      <fieldset className="min-w-0 px-4 pt-4 sm:px-5">
        <legend className="sr-only">QR de origen</legend>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2"><span aria-hidden="true" className="flex items-center gap-2 text-sm font-extrabold"><span className="grid size-6 place-items-center rounded-full bg-[#fcebed] text-xs text-accent">01</span>QR de origen</span><span className="text-sm text-muted">{town} · Demo</span></div>
        <div className="grid gap-2 sm:grid-cols-2">{sources.map(item => <label key={item.id} className="relative flex min-h-16 cursor-pointer items-start gap-2 rounded-xl border border-[#8995a3] px-3 py-2.5 hover:bg-[#fff8f9] has-checked:border-accent has-checked:bg-[#fff0f2] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
          <input type="radio" name="citizen-source" value={item.id} checked={sourceId === item.id} onChange={() => {setSourceId(item.id); setSent('')}} className="sr-only"/>
          <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-md ${sourceId === item.id ? 'bg-accent text-white' : 'bg-surface text-muted'}`}><Icon name={sourceId === item.id ? 'check' : 'pin'} size={15}/></span>
          <span className="min-w-0 text-sm"><strong className="block">{item.beach}</strong><span className="block text-muted">{item.access} · {item.id}</span></span>
        </label>)}</div>
      </fieldset>
      <form key={sourceId} onSubmit={submitReport} className="space-y-3.5 p-4 sm:p-5" aria-labelledby="citizen-report-title">
        <h3 id="citizen-report-title" className="flex items-center gap-2 text-sm font-extrabold"><span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-[#fcebed] text-xs text-accent">02</span>Cuéntanos qué observas</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <ReportField name="kind" label="Tipo de aviso (obligatorio)" icon="chat" options={reportKinds} required/>
          <ReportField name="flag" label="Bandera observada" icon="flag" options={[...flagNames, 'Sin bandera visible']}/>
          <ReportField name="sea" label="Estado del mar" icon="wave" options={seaNames}/>
          <ReportField name="crowd" label="Afluencia percibida" icon="people" options={['Baja', 'Media', 'Alta']}/>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><button type="submit" className="inline-flex min-h-12 w-full items-center justify-between gap-2 rounded-xl bg-accent px-4 text-left text-sm font-bold text-white hover:bg-red-800">Enviar aviso de prueba<Icon name="arrow" size={19}/></button><p className="flex items-center gap-1.5 text-sm text-muted"><Icon name="shield" size={15}/>No se piden datos personales.</p></div>
        <div role="status" className={sent ? 'flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-900' : 'sr-only'}>{sent && <><Icon name="check" size={17}/>{sent}</>}</div>
      </form>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#eedbd1] bg-[#fff7ef] px-4 py-2 text-sm text-[#813613] sm:px-5"><Icon name="info" size={18}/><p className="min-w-0 flex-1"><strong>No es un canal de emergencias.</strong> Si hay peligro inmediato, avisa a socorrismo o llama al 112.</p><a className="inline-flex min-h-11 items-center rounded-lg border border-current px-3 font-extrabold" aria-label="Llamar al 112" href="tel:112">112</a></div>
    </section>

    <section className={`${panel} min-w-0 overflow-hidden`} aria-labelledby="citizen-inbox-title">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-muted"><Icon name="inbox" size={21}/></span><div><h2 id="citizen-inbox-title" className="font-bold">Avisos recibidos</h2><p className="text-sm text-muted">Bandeja de la central · {town}</p></div></div>
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-900"><span className="size-1.5 rounded-full bg-emerald-700"/>Recepción simulada</span>
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 py-4 sm:px-5">
        {[{label:'Avisos recibidos', value:reports.length}, {label:'QR de origen', value:sources.length}].map(metric => <div key={metric.label} className="rounded-xl border border-line bg-surface px-3 py-2.5"><p className="text-2xl font-extrabold tabular-nums">{metric.value}</p><p className="text-sm font-semibold text-muted">{metric.label}</p></div>)}
      </div>
      <ol className="divide-y divide-line border-t border-line">{reports.map((report, i) => <li key={report.id} className={`px-4 py-3.5 sm:px-5 ${!i && !report.sample ? 'bg-[#fff8f9]' : ''}`}>
        <div className="flex items-start gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface text-muted"><Icon name="qr" size={17}/></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3"><p className="text-sm font-bold">{report.kind}</p><time dateTime={report.at.toISOString()} className="text-sm tabular-nums text-muted">{reportTime.format(report.at)}</time></div>
            <p className="mt-0.5 text-sm text-muted">{report.source.beach} · {report.source.access} · QR {report.source.id}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries({Bandera:report.flag, Mar:report.sea, Afluencia:report.crowd}).map(([label, value]) => value && <span key={label} className="rounded-md bg-surface px-2 py-1 text-xs font-semibold text-muted">{label}: {value}</span>)}
              <span className={`rounded-md px-2 py-1 text-xs font-bold ${report.sample ? 'bg-slate-100 text-muted' : 'bg-[#fcebed] text-accent'}`}>{report.sample ? 'Ejemplo' : !i ? 'Recién recibido' : 'Prueba local'}</span>
            </div>
          </div>
        </div>
      </li>)}</ol>
      <div className="flex items-start gap-2 border-t border-line px-4 py-3.5 text-sm leading-snug text-muted sm:px-5"><Icon name="shield" size={17}/><p>Observaciones sin validar. No se vinculan a puestos ni modifican el índice o la asignación de recursos.</p></div>
    </section>
  </div>
}

function App() {
  const [view, setView] = useState<View>('chat')
  const [town, setTown] = useState('Santander')
  const [date, setDate] = useState(demoDate)
  const [input, setInput] = useState('')
  type Message = { role: 'user' | 'assistant'; text: string; proposal?: boolean }
  const [threads, setThreads] = useState<Record<string, Message[]>>({})
  const [applied, setApplied] = useState<Record<string, boolean>>({})
  const [reports, setReports] = useState<Record<string, Report[]>>(initialReports)
  const key = `${town}|${date}`
  const transfers = Boolean(applied[key])
  const messages = threads[key] ?? []
  const log = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLInputElement>(null)
  const rows = date === demoDate || date === '2026-08-16'
    ? catalog[town].map((s, i) => date !== demoDate && s.flag !== null ? {...s, flag: i === 1 ? 2 : Math.max(0, s.flag - 1), rescue: i === 1 ? 1 : 0} : s)
      .sort((a,b) => (score(b) ?? -1) - (score(a) ?? -1))
    : []
  const top = rows.find(s => score(s) !== null)
  const donor = [...rows].reverse().find(s => s !== top && s.base > 2 && score(s) !== null && (score(s) ?? 100) < (score(top ?? s) ?? 0))
  const total = rows.reduce((sum, s) => sum + s.base, 0)
  const assigned = (s: Station) => s.base + (transfers ? s === top ? 1 : s === donor ? -1 : 0 : 0)
  useEffect(() => {
    if (log.current) log.current.scrollTop = messages.length ? log.current.scrollHeight : 0
  }, [key, messages.length, view])

  function send(text: string) {
    if (!text.trim()) return
    const query = text.toLocaleLowerCase('es')
    let answer: Message = { role:'assistant', text:'Puedo explicar el índice, señalar el puesto prioritario o simular una redistribución local. Prueba una de las consultas sugeridas.' }
    if (/[ií]ndice|f[oó]rmula|metodolog|cobertura|datos/.test(query)) {
      answer.text = `El índice es retrospectivo, de 0 a 100: bandera inicial (hasta 30), estado del mar (30), curas registradas (20) y rescates registrados (20). Hay contexto en ${rows.filter(s => score(s) !== null).length} de ${catalog[town].length} puestos para esta fecha. Sin contexto no calculo un índice; no es una predicción.`
    } else if (/redistrib|simul|recurs|asign|refuer|mover/.test(query)) {
      answer = donor && top ? {role:'assistant', text:`Para ${town}, puedo simular el traslado de 1 socorrista de ${donor.name} a ${top.name}. Se conservan los ${total} recursos ficticios del municipio y un mínimo supuesto de 2 por puesto.`, proposal:true}
        : {role:'assistant', text:'No hay una redistribución válida para esta fecha con los supuestos de la demo. No se toman recursos de otro municipio ni de puestos sin datos.'}
    } else if (/prior|riesgo|puesto|resum|atenci/.test(query)) {
      answer.text = top ? `${top.name} tiene la mayor prioridad en ${town}: ${score(top)}/100. Factores observados: bandera ${flagNames[top.flag ?? 0].toLowerCase()}, mar en ${seaNames[top.sea].toLowerCase()}, ${top.care} partes de cura y ${top.rescue} de rescate. Son datos sintéticos de una jornada ya observada en la demo.`
        : 'Esta fecha no tiene contexto de socorrismo en la muestra. No puedo establecer prioridades; prueba el 15 o el 16 de agosto de 2026.'
    }
    setThreads(current => ({...current, [key]: [...(current[key] ?? []), { role:'user', text:text.trim() }, answer]}))
    setInput('')
  }

  const toggleSimulation = () => setApplied(current => ({...current, [key]: !current[key]}))
  function proposal() {
    if (!donor || !top) return null
    return <div className="mt-4 overflow-hidden rounded-xl border border-[#eedee0] bg-[#fffafa]">
      <div className="p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2"><span className="text-sm font-bold text-accent">Propuesta de refuerzo</span><span className="rounded-full bg-[#fbe7e9] px-2 py-0.5 text-xs font-semibold text-accent">Simulación</span></div>
        <p className="text-sm leading-relaxed text-muted">Reasignar <strong className="text-ink">1 socorrista</strong> de {donor.name} a {top.name}. Se mantienen {total} en {town} y un mínimo supuesto de 2 por puesto.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-[#eedee0] px-4 py-2"><button className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-accent hover:underline" onClick={toggleSimulation}>{transfers ? 'Deshacer simulación' : 'Aplicar simulación'}<Icon name={transfers ? 'reset' : 'arrow'} size={16}/></button>{transfers && <span className="text-sm font-semibold text-emerald-800">Simulación aplicada</span>}</div>
    </div>
  }

  function stationList(detailed = false) {
    if (!rows.length) return <p className="px-5 py-8 text-sm leading-relaxed text-muted">No hay datos para esta fecha. Prueba el 15 o el 16 de agosto de 2026.</p>
    return <div className="divide-y divide-line">{rows.map(s => <div key={s.name} className="px-5 py-3.5">
      <div className="flex items-center gap-3">
        <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${s === top ? 'bg-red-50 text-accent' : 'bg-[#f2f4f6] text-muted'}`}><Icon name="flag" size={17}/></span>
        <div className="min-w-0 flex-1"><div className="text-sm font-bold text-ink">{s.name}</div><div className="text-sm text-muted">{assigned(s)} socorristas{transfers && s.base !== assigned(s) && <strong className="ml-1.5 text-accent">({assigned(s) > s.base ? '+1' : '−1'})</strong>}</div></div>
        <div className="text-right"><div className="mb-0.5 text-sm font-bold tabular-nums text-ink">{score(s) === null ? '—' : `${score(s)}/100`}</div><Risk value={score(s)}/></div>
      </div>
      {detailed && <p className="mt-2 pl-12 text-sm leading-relaxed text-muted">{s.flag === null ? 'Sin contexto; no se calcula el riesgo.' : `Bandera ${flagNames[s.flag].toLowerCase()} (+${15*s.flag}) · ${seaNames[s.sea]} (+${10*s.sea}) · ${s.care} curas (+${Math.min(s.care*4,20)}) · ${s.rescue} rescates (+${Math.min(s.rescue*15,20)})`}</p>}
    </div>)}</div>
  }

  return <div className="min-h-screen bg-surface text-ink">
    <header className="flex min-h-[72px] flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-line bg-white px-4 py-2 md:px-7">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-xl bg-accent text-white"><Icon name="cross" size={24}/></div>
        <div><div className="text-[17px] leading-5 font-extrabold tracking-tight">Cruz Roja <span className="font-semibold">Cantabria</span></div><div className="text-sm text-muted">Planificación de socorrismo</div></div>
      </div>
      <div className="flex items-center gap-2.5"><span className="hidden text-sm font-medium text-muted sm:inline">Hackatón CTC × Cruz Roja</span><span className="inline-flex items-center gap-2 rounded-full border border-[#eedbd1] bg-[#fff7ef] px-3 py-1.5 text-xs font-bold text-[#8b3915]"><span className="size-1.5 rounded-full bg-[#b64f24]"/>Modo demostración</span></div>
    </header>
    <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-[1800px] flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col border-b border-line bg-white p-3 md:w-[224px] md:border-r md:border-b-0 md:px-4 md:py-7 lg:w-[242px]">
        <div className="hidden px-3 pb-3 text-xs font-bold tracking-[.14em] text-muted uppercase md:block">Espacio de trabajo</div>
        <nav aria-label="Espacio de trabajo" className="flex flex-wrap gap-1 md:flex-col">{nav.map(item => <button key={item.id} aria-current={view === item.id ? 'page' : undefined} onClick={() => setView(item.id)} className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-left text-sm font-semibold ${view === item.id ? 'bg-[#fcebed] text-accent' : 'text-muted hover:bg-surface hover:text-ink'}`}><Icon name={item.icon} size={18}/>{item.label}</button>)}</nav>
        <div className="mt-auto hidden border-t border-line pt-4 md:block"><div className="flex items-start gap-2.5 px-2"><Icon name="shield" size={19}/><div><p className="text-sm font-bold">Apoyo a la coordinación</p><p className="mt-1 text-sm leading-snug text-muted">No sustituye la supervisión humana.</p></div></div></div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-7 lg:px-8 lg:py-8">
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[.16em] text-accent uppercase"><span className="h-0.5 w-5 bg-accent"/>Operaciones de socorrismo</div>
          <h1 className="text-[clamp(1.85rem,3.2vw,2.65rem)] leading-[1.08] font-extrabold tracking-[-.045em]">{nav.find(item => item.id === view)?.label}</h1>
          <p className="mt-2.5 text-[15px] text-muted">{view === 'forecast' ? 'Prioridad estacional antes de abrir el servicio.' : view === 'chat' ? 'Revisa el riesgo por puesto y simula refuerzos dentro de cada municipio.' : view === 'risk' ? 'Consulta los factores del índice retrospectivo por puesto y día.' : view === 'citizen' ? 'Prueba el formulario de los QR de playa y comprueba cómo llegan los avisos a la central.' : 'Consulta cómo se calcula el índice y qué límites tiene la simulación.'}</p>
        </div>

        {view === 'forecast' ? <Prevision/> : <div className={`${panel} mb-5 flex flex-wrap items-end gap-x-5 gap-y-3 px-4 py-3.5 sm:px-5`}>
          <label className="min-w-0 flex-1 basis-48 sm:max-w-[260px]"><span className="mb-1.5 block text-sm font-semibold">Municipio</span><span className="relative block"><span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"><Icon name="pin" size={17}/></span><select value={town} onChange={e => {setTown(e.target.value); setInput('')}} className="min-h-11 w-full appearance-none rounded-lg border border-line bg-white pr-9 pl-9 text-sm font-semibold">{Object.keys(catalog).map(name => <option key={name}>{name}</option>)}</select><span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"><Icon name="down" size={15}/></span></span></label>
          {view !== 'citizen' && <label className="min-w-0 flex-1 basis-40 sm:max-w-[208px]"><span className="mb-1.5 block text-sm font-semibold">Fecha de análisis</span><input type="date" value={date} onChange={e => {setDate(e.target.value); setInput('')}} className="min-h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-semibold" /></label>}
          <span className="flex min-h-11 items-center gap-2 text-sm text-muted xl:ml-auto"><Icon name="info" size={16}/>{view === 'citizen' ? 'QR de ejemplo · Avisos en esta sesión' : 'Análisis retrospectivo · Datos sintéticos'}</span>
        </div>}

        {view === 'citizen' && <CitizenPanel key={town} town={town} reports={reports[town]} onReceive={report => setReports(current => ({...current, [town]:[report, ...current[town]]}))}/>}
        {view === 'chat' && <div className="grid items-start gap-5 min-[1150px]:grid-cols-[minmax(0,1fr)_minmax(322px,0.58fr)]">
          <section aria-labelledby="assistant-title" className={`${panel} min-w-0 overflow-hidden`}>
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#fcebed] text-accent"><Icon name="spark" size={21}/></span><div><h2 id="assistant-title" className="text-base font-bold">Asistente de coordinación</h2><p className="text-sm text-muted">Recomendaciones por municipio</p></div></div>
              <button type="button" onClick={() => {setThreads(current => ({...current, [key]:[]})); setInput(''); box.current?.focus()}} title="Limpiar conversación" aria-label="Limpiar conversación" className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface"><Icon name="reset" size={18}/></button>
            </div>
            <div ref={log} role="log" aria-label="Conversación con el asistente" tabIndex={0} className="max-h-[440px] min-h-[330px] space-y-4 overflow-y-auto bg-[#fafbfc] p-4 sm:p-5">
              <div className="flex items-center gap-3 text-xs font-semibold text-muted"><span className="h-px flex-1 bg-line"/><span>{displayDate(date)}</span><span className="h-px flex-1 bg-line"/></div>
              <div className="flex items-start gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-white"><Icon name="spark" size={17}/></span><div className="min-w-0 max-w-[570px] flex-1 rounded-xl rounded-tl-sm border border-line bg-white p-4">
                <p className="mb-1 text-sm font-bold">Hola, equipo de coordinación.</p>
                {top ? <p className="text-sm leading-relaxed text-muted">Para <strong className="text-ink">{town}</strong>, el <strong className="text-ink">{top.name}</strong> encabeza la prioridad con <strong className="text-ink">{score(top)}/100</strong>. Se registraron bandera {flagNames[top.flag ?? 0].toLowerCase()}, mar en {seaNames[top.sea].toLowerCase()} y {top.rescue === 1 ? 'un parte de rescate' : `${top.rescue} partes de rescate`}.</p>
                  : <p className="text-sm leading-relaxed text-muted">No hay contexto para {town} en la fecha seleccionada. Puedes probar el 15 o el 16 de agosto de 2026.</p>}
                {proposal()}
              </div></div>
              {messages.map((message, i) => <div key={i} className={`flex items-start gap-2.5 ${message.role === 'user' ? 'justify-end' : ''}`}>
                {message.role === 'assistant' && <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-white"><Icon name="spark" size={17}/></span>}
                <div className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed [overflow-wrap:anywhere] ${message.role === 'user' ? 'bg-[#fcebed] text-[#7f1626]' : 'border border-line bg-white text-muted'}`}><span className="sr-only">{message.role === 'user' ? 'Tú: ' : 'Asistente: '}</span>{message.text}{message.proposal && proposal()}</div>
              </div>)}
            </div>
            <div className="border-t border-line p-4 sm:px-5">
              <div className="mb-3 flex flex-wrap gap-2">{prompts.map(prompt => <button key={prompt} onClick={() => send(prompt)} className="min-h-11 rounded-lg border border-line px-2.5 text-left text-sm font-medium text-muted hover:border-red-200 hover:bg-red-50 hover:text-accent">{prompt}</button>)}</div>
              <form className="flex items-center gap-2" onSubmit={(e: FormEvent) => {e.preventDefault(); send(input)}}>
                <input ref={box} aria-label="Consulta al asistente" placeholder="Escribe una consulta sobre el municipio…" value={input} onChange={e => setInput(e.target.value)} className="min-h-11 min-w-0 flex-1 rounded-lg border border-line px-3 text-sm placeholder:text-muted"/>
                <button aria-label="Enviar consulta" title="Enviar consulta" className={`${primary} size-11 shrink-0 px-0`} disabled={!input.trim()}><Icon name="up" size={19}/></button>
              </form>
              <p className="mt-2 text-sm text-muted">Asistente de demostración basado en reglas.</p>
            </div>
          </section>
          <section aria-labelledby="resource-title" className={`${panel} min-w-0 overflow-hidden`}>
            <div className="flex items-center gap-3 border-b border-line px-5 py-3"><span className="grid size-10 place-items-center rounded-xl bg-[#f2f4f6] text-muted"><Icon name="people" size={21}/></span><div><h2 id="resource-title" className="text-base font-bold">Recursos del municipio</h2><p className="text-sm text-muted">{town} · Dotación ficticia</p></div></div>
            <div className="px-5 pt-4 pb-2"><div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-[#f8f9fb] px-3.5 py-3"><div><p className="text-sm font-bold">Socorristas asignados</p><p className="mt-0.5 text-sm text-muted" aria-live="polite">{transfers ? 'Redistribución simulada' : 'Escenario inicial'}</p></div><strong className="text-2xl tracking-tight tabular-nums">{rows.length ? total : '—'}</strong></div></div>
            <div className="flex justify-between gap-2 px-5 pt-3 pb-1 text-xs font-bold tracking-[.1em] text-muted uppercase"><span>Puesto</span><span>Riesgo</span></div>
            {stationList()}
            <div className="border-t border-line px-5 py-2.5"><button className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-accent hover:underline" onClick={() => setView('risk')}>Ver detalle del índice <Icon name="chevron" size={16}/></button></div>
          </section>
        </div>}

        {view === 'chat' && <button className={`${panel} mt-5 flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left hover:bg-[#fff8f9] sm:px-5`} onClick={() => setView('citizen')}>
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fcebed] text-accent"><Icon name="qr" size={20}/></span><span className="min-w-0 flex-1"><strong className="block text-sm">Apoyo ciudadano</strong><span className="block text-sm text-muted">{reports[town].length} avisos QR en {town} · Recepción simulada</span></span><Icon name="chevron" size={18}/>
        </button>}
        {view === 'risk' && <section className={`${panel} max-w-3xl overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4"><div><h2 className="text-lg font-bold">Prioridad por puesto · {town}</h2><p className="text-sm text-muted">{displayDate(date)} · Contexto disponible en {rows.filter(s => score(s) !== null).length} de {catalog[town].length} puestos.</p></div><button className={secondary} onClick={() => setView('chat')}><Icon name="chat" size={17}/>Ir al asistente</button></div>
          {stationList(true)}
        </section>}
        {view === 'about' && <section className={`${panel} max-w-3xl space-y-5 p-5 sm:p-6`}>
          <div><h2 className="text-lg font-bold">Índice retrospectivo (0–100)</h2><p className="mt-2 text-sm leading-relaxed text-muted">Se calcula por municipio, puesto y día. Combina el contexto del servicio con la carga de atención registrada. No estima la probabilidad de un rescate ni anticipa jornadas futuras.</p></div>
          <dl className="grid gap-3 sm:grid-cols-2">{[['Bandera inicial','Verde 0, amarilla 15, roja 30.'], ['Estado del mar','Llana 0, rizada 10, marejadilla 20, marejada 30.'], ['Curas registradas','4 puntos por parte, hasta 20.'], ['Rescates registrados','15 puntos por parte, hasta 20.']].map(([title,description]) => <div className="rounded-lg border border-line bg-surface p-3 text-sm" key={title}><dt className="font-bold">{title}</dt><dd className="mt-1 text-muted">{description}</dd></div>)}</dl>
          <p className="text-sm leading-relaxed text-muted"><strong className="text-ink">Lectura:</strong> bajo 0–39, medio 40–69 y alto 70–100. Sin contexto se muestra «Sin datos»; un cero en atenciones significa cero partes registrados, no ausencia de incidentes.</p>
          <p className="text-sm leading-relaxed text-muted"><strong className="text-ink">Simulación:</strong> se propone mover un socorrista desde el puesto de menor índice elegible al de mayor índice del mismo municipio. Se exige un mínimo ficticio de 2 por puesto y se mantiene el total municipal. No se usan dotaciones reales ni se realizan asignaciones operativas.</p>
          <p className="text-sm leading-relaxed text-muted"><strong className="text-ink">Alcance:</strong> la muestra ficticia cubre el 15 y el 16 de agosto de 2026. No se han importado los CSV originales, ni se han validado correspondencias con playas, enlaces de partes o coberturas reales. Las consultas y simulaciones se pierden al recargar.</p>
        </section>}

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-sm text-muted"><span className="flex items-center gap-2"><Icon name="shield" size={16}/>Prototipo no operativo · Requiere validación de Cruz Roja</span><span>Hackatón · Cantabria 2026</span></footer>
      </main>
    </div>
  </div>
}

export default App
