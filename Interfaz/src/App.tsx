import { categorias, decimal, factores, fechaLarga, puestos, resumen } from './municipios'
import type { Datos, Fila } from './municipios'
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
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">{icons[name]}</svg>
}

type NivelPrioridad = 'alta' | 'media' | 'resto' | 'sinDatos'
const coloresPrioridad: Record<NivelPrioridad, { etiqueta: string; fondo: string; borde: string; texto: string }> = {
  alta: { etiqueta: 'Mayor prioridad relativa', fondo: '#fce8e8', borde: '#b51d34', texto: '#781729' },
  media: { etiqueta: 'Prioridad intermedia', fondo: '#fff2d9', borde: '#c27b12', texto: '#70420a' },
  resto: { etiqueta: 'Resto con datos', fondo: '#e4f2ee', borde: '#37806e', texto: '#205548' },
  sinDatos: { etiqueta: 'Sin datos suficientes', fondo: '#eef1f4', borde: '#8793a0', texto: '#536170' },
}

function EsquemaPuestos({ rows, municipio, fecha }: { rows: Fila[]; municipio: string; fecha: string }) {
  const [zoom, setZoom] = useState(1)
  const [enfoque, setEnfoque] = useState({ x: 400, y: 180 })
  const [seleccionado, setSeleccionado] = useState(rows[0]?.nombre ?? '')
  const conDatos = rows.filter(fila => fila.perfil)
  const tercios = Math.ceil(conDatos.length / 3)
  const altura = Math.max(270, 72 + Math.ceil(rows.length / 4) * 145 + 20)
  const activa = rows.find(fila => fila.nombre === seleccionado) ?? rows[0]
  const indiceActiva = Math.max(0, rows.findIndex(fila => fila.nombre === activa?.nombre))

  function nivel(fila: Fila): NivelPrioridad {
    if (!fila.perfil) return 'sinDatos'
    const posicion = conDatos.findIndex(item => item.nombre === fila.nombre)
    if (posicion < tercios) return 'alta'
    if (posicion < tercios * 2) return 'media'
    return 'resto'
  }

  function posicion(indice: number) {
    const columna = indice % 4
    const fila = Math.floor(indice / 4)
    return { x: 14 + columna * 195, y: 58 + fila * 145 }
  }

  function enfocar(indice: number) {
    const fila = rows[indice]
    if (!fila) return
    const punto = posicion(indice)
    setSeleccionado(fila.nombre)
    setEnfoque({ x: punto.x + 86, y: punto.y + 55 })
    setZoom(1.65)
  }

  function ajustarZoom(cambio: number) {
    setZoom(actual => Math.max(1, Math.min(2.5, Number((actual + cambio).toFixed(2)))))
  }

  function restablecerVista() {
    setZoom(1)
    setEnfoque({ x: 400, y: altura / 2 })
  }

  return <section className={`${panel} min-w-0 overflow-hidden`} aria-labelledby="scheme-title">
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-4">
      <div>
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-900">
          Esquema ilustrativo · no geográfico
        </div>
        <h2 id="scheme-title" className="text-lg font-bold">Puestos de {municipio}</h2>
        <p className="mt-1 text-sm text-muted">{fechaLarga(fecha)} · La posición de las tarjetas no representa ubicaciones reales.</p>
      </div>
      <div className="flex items-center gap-2" aria-label="Controles de zoom">
        <button type="button" className={secondary} aria-label="Reducir zoom" onClick={() => ajustarZoom(-0.2)}>−</button>
        <span className="min-w-14 text-center text-sm font-semibold tabular-nums text-muted">{Math.round(zoom * 100)} %</span>
        <button type="button" className={secondary} aria-label="Aumentar zoom" onClick={() => ajustarZoom(0.2)}>+</button>
        <button type="button" className={secondary} onClick={restablecerVista}>Restablecer</button>
      </div>
    </div>
    {!rows.length ? <p className="px-5 py-8 text-sm text-muted">No hay puestos para mostrar en esta fecha. Sin datos no significa riesgo bajo.</p> : <>
      <div className="p-4 sm:p-5">
        <div className="overflow-hidden rounded-xl border border-line bg-[#f7f9fa]">
          <svg
            className="block h-auto max-h-[480px] w-full touch-pan-y"
            viewBox={`0 0 800 ${altura}`}
            role="group"
            aria-label={`Esquema no geográfico de puestos de ${municipio}`}
            onWheel={event => {
              event.preventDefault()
              ajustarZoom(event.deltaY < 0 ? 0.12 : -0.12)
            }}
          >
            <defs>
              <pattern id="esquema-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#e5e9ec" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="800" height={altura} fill="url(#esquema-grid)" />
            <g transform={`translate(400 ${altura / 2}) scale(${zoom}) translate(${-enfoque.x} ${-enfoque.y})`}>
              {rows.map((fila, indice) => {
                const punto = posicion(indice)
                const color = coloresPrioridad[nivel(fila)]
                const seleccionadoAhora = fila.nombre === activa?.nombre
                const rango = conDatos.findIndex(item => item.nombre === fila.nombre) + 1
                return <g
                  key={fila.nombre}
                  role="button"
                  tabIndex={0}
                  aria-label={`${fila.nombre}: ${color.etiqueta}${fila.perfil ? `, ${decimal(fila.perfil.indice)} sobre 100` : ''}. Seleccionar y ampliar.`}
                  aria-pressed={seleccionadoAhora}
                  className="cursor-pointer outline-none"
                  onClick={() => enfocar(indice)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      enfocar(indice)
                    }
                  }}
                >
                  <rect
                    x={punto.x}
                    y={punto.y}
                    width="172"
                    height="110"
                    rx="15"
                    fill={color.fondo}
                    stroke={seleccionadoAhora ? '#192231' : color.borde}
                    strokeWidth={seleccionadoAhora ? 3 : 1.5}
                  />
                  <circle cx={punto.x + 20} cy={punto.y + 22} r="5" fill={color.borde} />
                  <text x={punto.x + 33} y={punto.y + 26} fill={color.texto} fontSize="12" fontWeight="700">
                    {fila.perfil ? `Prioridad ${rango}` : 'Sin datos'}
                  </text>
                  <text x={punto.x + 13} y={punto.y + 53} fill="#192231" fontSize="15" fontWeight="800">
                    {fila.nombre.length > 18 ? `${fila.nombre.slice(0, 17)}…` : fila.nombre}
                  </text>
                  <text x={punto.x + 13} y={punto.y + 77} fill="#526579" fontSize="12">
                    {fila.perfil ? `${decimal(fila.perfil.indice)} / 100 · ${fila.perfil.n} días` : 'No se calcula índice'}
                  </text>
                  <text x={punto.x + 13} y={punto.y + 97} fill="#526579" fontSize="11">
                    {color.etiqueta}
                  </text>
                </g>
              })}
            </g>
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-xs leading-relaxed text-muted">Haz clic en un puesto para ampliarlo. También puedes usar la rueda del ratón y los controles de zoom.</p>
          <div className="flex gap-2">
            <button type="button" className={secondary} onClick={() => enfocar((indiceActiva - 1 + rows.length) % rows.length)}>Puesto anterior</button>
            <button type="button" className={secondary} onClick={() => enfocar((indiceActiva + 1) % rows.length)}>Puesto siguiente</button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5" aria-label="Leyenda de prioridad relativa">
          {(Object.entries(coloresPrioridad) as [NivelPrioridad, typeof coloresPrioridad[NivelPrioridad]][]).map(([clave, color]) => (
            <span key={clave} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink">
              <span className="size-3 rounded-sm" style={{ backgroundColor: color.borde }} />
              {color.etiqueta}{clave === 'alta' ? ' · tercio superior' : clave === 'media' ? ' · tercio siguiente' : ''}
            </span>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-line bg-white p-4" aria-live="polite">
          {activa?.perfil ? <>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="m-0 text-base font-bold">{activa.nombre}</h3>
              <span className="text-sm font-bold text-ink">{decimal(activa.perfil.indice)} / 100 · prioridad relativa {indiceActiva + 1}</span>
            </div>
            <p className="mt-1 text-sm text-muted">{activa.perfil.n} días comparables de {activa.dias} días con servicio. Índice orientativo; no expresa probabilidad de rescate.</p>
            <div className="flex flex-wrap gap-2">
              {factores(activa.perfil).slice(0, 2).map(([clave, valor]) => (
                <span key={clave} className="rounded-md bg-surface px-2.5 py-1.5 text-xs text-ink">{categorias[clave]} · {decimal(valor)} pts</span>
              ))}
            </div>
          </> : <p className="m-0 text-sm text-muted">{activa ? `${activa.nombre}: sin datos suficientes para esta fecha. No se asigna un nivel de riesgo.` : 'Selecciona un puesto para consultar sus factores.'}</p>}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Los colores ordenan puestos únicamente dentro de este municipio y esta fecha: tercio superior, siguiente tercio y resto con datos. No son límites de riesgo, zonas de playa ni una comparación entre municipios. Esquema sin geografía ni coordenadas.
        </p>
      </div>
    </>}
  </section>
}

const demoDate = '2027-08-15'
const unidades = ['Embarcación 1', 'Embarcación 2', 'Ambulancia']
const nav = [{id:'chat', label:'Central de coordinación', icon:'chat'}, {id:'risk', label:'Índice de riesgo', icon:'chart'}, {id:'scheme', label:'Esquema de puestos', icon:'layout'}, {id:'about', label:'Metodología', icon:'book'}] as const
type View = typeof nav[number]['id']
const prompts = ['¿Qué puesto debo priorizar?', 'Explica el índice', 'Simular apoyos']
const panel = 'rounded-2xl border border-line bg-white shadow-[0_2px_4px_#1c253105]'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50'
function App() {
  const [view, setView] = useState<View>('chat')
  const [town, setTown] = useState('Laredo')
  const [date, setDate] = useState(demoDate)
  const [datos, cargar] = useState<Datos>()
  const [error, fallo] = useState(false)
  const [input, setInput] = useState('')
  type Message = { role: 'user' | 'assistant'; text: string }
  const [threads, setThreads] = useState<Record<string, Message[]>>({})
  const [planes, guardar] = useState<Record<string, string[]>>({})
  const [editar, simular] = useState(false)
  const key = town + '|' + date
  const messages = threads[key] ?? []
  const log = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLInputElement>(null)
  const municipio = datos?.municipios[town]
  const rows = puestos(municipio, date)
  const disponibles = rows.filter(s => s.perfil)
  const top = disponibles[0]
  const laredo = town === 'Laredo'
  const plan = planes[key] ?? unidades.map(() => '')
  const historico = date.startsWith('2027-') ? '2025 y 2026' : '2025'
  const sinDatos = error ? 'No se pudieron cargar los perfiles locales. Ejecuta run.bat preparar-laredo y vuelve a cargar la página.'
    : !datos ? 'Cargando los perfiles municipales…'
    : 'Sin datos suficientes para esta fecha. Selecciona de junio a septiembre de 2026 o 2027.'
  useEffect(() => {
    const control = new AbortController()
    fetch('/api/municipios', {signal: control.signal, cache: 'no-store'})
      .then(async r => {
        if (!r.ok) throw Error()
        const d: Datos = await r.json()
        if (!d.municipios?.Laredo) throw Error()
        cargar(d)
      }).catch(() => { if (!control.signal.aborted) fallo(true) })
    return () => control.abort()
  }, [])
  useEffect(() => {
    if (log.current) log.current.scrollTop = messages.length ? log.current.scrollHeight : 0
  }, [key, messages.length, view])
  useEffect(() => { simular(false); setInput('') }, [key])

  function send(text: string) {
    if (!text.trim()) return
    const query = text.toLocaleLowerCase('es')
    const etiqueta = 'Previsión de ' + town + ' · ' + fechaLarga(date) + '. '
    const torre = query.match(/torre\s*(\d+)/)
    let respuesta = 'Puedo explicar el índice, señalar la prioridad del día o resumir la cobertura.'
    if (!top) respuesta = sinDatos
    else if (/redistrib|simul|recurs|asign|refuer|mover|apoyo|ambulancia|embarcaci/.test(query)) {
      if (laredo) {
        respuesta = 'Puedes asignar dos embarcaciones y una ambulancia a las torres de Laredo. La simulación conserva las tres unidades y no modifica las coberturas.'
        simular(true)
      } else respuesta = 'No hay dotaciones confirmadas para este municipio. La simulación solo está disponible en Laredo.'
    } else if (torre) {
      const fila = rows.find(s => s.nombre.toLowerCase() === 'torre ' + torre[1])
      respuesta = fila ? resumen(fila) : 'Esa torre no figura en el catálogo del municipio.'
    } else if (/[ií]ndice|f[oó]rmula|metodolog|cobertura|datos|factor|por qu[eé]/.test(query)) {
      respuesta = 'Hay previsión para ' + disponibles.length + ' de ' + rows.length + ' puestos. Se compara el mismo mes y tipo de día del histórico de ' + historico + '. ' + resumen(top) + ' La escala de 0 a 100 indica prioridad relativa, no probabilidad de rescate.'
    } else if (/prior|riesgo|puesto|resum|atenci|previsi|torre/.test(query)) {
      respuesta = 'Primera prioridad de revisión. ' + resumen(top)
    }
    setThreads(actual => ({...actual, [key]: [...(actual[key] ?? []), {role:'user',text:text.trim()}, {role:'assistant',text:etiqueta + respuesta}]}))
    setInput('')
  }

  function propuesta() {
    if (!laredo || !top) return null
    return <div className="mt-4 overflow-hidden rounded-xl border border-[#eedee0] bg-[#fffafa]">
      <div className="p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2"><span className="text-sm font-bold text-accent">Apoyo a las torres</span><span className="rounded-full bg-[#fbe7e9] px-2 py-0.5 text-xs font-semibold text-accent">Simulación</span></div>
        <p className="text-sm leading-relaxed text-muted">2 embarcaciones y 1 ambulancia para las 8 torres. Las asignaciones son orientativas y requieren revisión humana.</p>
      </div>
      <button className="flex min-h-11 w-full items-center gap-2 border-t border-[#eedee0] px-4 text-sm font-bold text-accent hover:underline" onClick={()=>simular(true)}>
        {plan.some(Boolean) ? 'Editar simulación' : 'Simular apoyos'}<Icon name="arrow" size={16}/>
      </button>
    </div>
  }

  function puesto(s: Fila, i: number, detailed: boolean) {
    const perfil = s.perfil
    const apoyo = unidades.filter((_, n) => plan[n] === s.nombre)
    return <div key={s.nombre} className="px-5 py-3">
      <div className="flex items-center gap-3">
        <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${s === top ? 'bg-red-50 text-accent' : 'bg-[#f2f4f6] text-muted'}`}><Icon name="flag" size={17}/></span>
        <div className="min-w-0 flex-1"><div className="text-sm font-bold text-ink">{s.nombre}</div>
          <div className="text-sm text-muted">{perfil ? perfil.n + ' días comparables' : 'Sin datos suficientes'}</div>
          {apoyo.length > 0 && <div className="text-xs font-bold text-accent">Simulado · {apoyo.join(', ')}</div>}
        </div>
        <div className="text-right">
          <div className="mb-0.5 text-sm font-bold tabular-nums text-ink">{perfil ? decimal(perfil.indice) + '/100' : '—'}</div>
          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${s === top ? 'bg-red-50 text-accent' : 'bg-slate-100 text-muted'}`}>{perfil ? 'Prioridad ' + (i+1) : 'Sin datos'}</span>
        </div>
      </div>
      {detailed && perfil && <div className="mt-2 pl-12 text-sm text-muted">
        <p>{s.dias} días con servicio en {historico}. {perfil.n < 10 && 'Muestra comparable pequeña.'}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">{factores(perfil).map(([k,n])=>
          <span key={k} className="rounded-md bg-surface px-2 py-1 text-xs">{categorias[k]} <b>{decimal(n)} pts</b></span>)}</div>
      </div>}
    </div>
  }

  function stationList(detailed = false) {
    if (!top) return <p className="px-5 py-8 text-sm leading-relaxed text-muted">{sinDatos}</p>
    return <div className="divide-y divide-line">{rows.map((s,i) => puesto(s,i,detailed))}</div>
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
          <p className="mt-2.5 text-[15px] text-muted">{view === 'chat' ? 'Consulta la previsión antes de abrir el servicio y revisa las prioridades del municipio.' : view === 'risk' ? 'Consulta los factores del índice previsto por puesto y día.' : view === 'scheme' ? 'Explora un esquema ilustrativo de prioridades; no representa la geografía de la playa.' : 'Consulta cómo se calcula el índice y qué límites tiene la simulación.'}</p>
        </div>

        <div className={`${panel} mb-5 flex flex-wrap items-end gap-x-5 gap-y-3 px-4 py-3.5 sm:px-5`}>
          <label className="min-w-0 flex-1 basis-48 sm:max-w-[260px]"><span className="mb-1.5 block text-sm font-semibold">Municipio</span><span className="relative block"><span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"><Icon name="pin" size={17}/></span><select value={town} onChange={e => {setTown(e.target.value); setInput('')}} className="min-h-11 w-full appearance-none rounded-lg border border-line bg-white pr-9 pl-9 text-sm font-semibold">{Object.keys(datos?.municipios ?? { Laredo: null }).map(name => <option key={name}>{name}</option>)}</select><span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"><Icon name="down" size={15}/></span></span></label>
          <label className="min-w-0 flex-1 basis-40 sm:max-w-[208px]"><span className="mb-1.5 block text-sm font-semibold">Fecha de previsión</span><input type="date" min="2026-06-01" max="2027-09-30" value={date} onChange={e => {setDate(e.target.value); setInput('')}} className="min-h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-semibold" /></label>
          <span className="flex min-h-11 items-center gap-2 text-sm text-muted xl:ml-auto"><Icon name="info" size={16}/>{top ? 'Previsión estacional · Histórico ' + historico : datos ? 'Sin previsión' : 'Perfiles locales'}</span>
        </div>

        {view === 'chat' && <div className="grid items-start gap-5 min-[1150px]:grid-cols-[minmax(0,1fr)_minmax(322px,0.58fr)]">
          <section aria-labelledby="assistant-title" className={`${panel} min-w-0 overflow-hidden`}>
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#fcebed] text-accent"><Icon name="spark" size={21}/></span><div><h2 id="assistant-title" className="text-base font-bold">Asistente de coordinación</h2><p className="text-sm text-muted">Recomendaciones por municipio</p></div></div>
              <button type="button" onClick={() => {setThreads(current => ({...current, [key]:[]})); setInput(''); box.current?.focus()}} title="Limpiar conversación" aria-label="Limpiar conversación" className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface"><Icon name="reset" size={18}/></button>
            </div>
            <div ref={log} role="log" aria-label="Conversación con el asistente" tabIndex={0} className="max-h-[440px] min-h-[330px] space-y-4 overflow-y-auto bg-[#fafbfc] p-4 sm:p-5">
              <div className="flex items-center gap-3 text-xs font-semibold text-muted"><span className="h-px flex-1 bg-line"/><span>{fechaLarga(date)}</span><span className="h-px flex-1 bg-line"/></div>
              <div className="flex items-start gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-white"><Icon name="spark" size={17}/></span><div className="min-w-0 max-w-[570px] flex-1 rounded-xl rounded-tl-sm border border-line bg-white p-4">
                <p className="mb-1 text-sm font-bold">Hola, equipo de coordinación.</p>
                {top?.perfil ? <p className="text-sm leading-relaxed text-muted">
                  En <strong className="text-ink">{town}</strong>, la primera prioridad de revisión es <strong className="text-ink">{top.nombre}</strong> con <strong className="text-ink">{decimal(top.perfil.indice)}/100</strong>.
                  {' '}La categoría con más peso es «{categorias[factores(top.perfil)[0][0]]}». La estimación se basa en {top.perfil.n} días comparables de {top.dias} con servicio.
                  {top.perfil.n < 10 && ' La muestra es pequeña.'}
                </p> : <p className="text-sm leading-relaxed text-muted">{sinDatos}</p>}
                {propuesta()}
              </div></div>
              {messages.map((message, i) => <div key={i} className={`flex items-start gap-2.5 ${message.role === 'user' ? 'justify-end' : ''}`}>
                {message.role === 'assistant' && <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-white"><Icon name="spark" size={17}/></span>}
                <div className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed [overflow-wrap:anywhere] ${message.role === 'user' ? 'bg-[#fcebed] text-[#7f1626]' : 'border border-line bg-white text-muted'}`}><span className="sr-only">{message.role === 'user' ? 'Tú: ' : 'Asistente: '}</span>{message.text}</div>
              </div>)}
            </div>
            <div className="border-t border-line p-4 sm:px-5">
              <div className="mb-3 flex flex-wrap gap-2">{prompts.slice(0, laredo ? 3 : 2).map(prompt => <button key={prompt} onClick={() => send(prompt)} className="min-h-11 rounded-lg border border-line px-2.5 text-left text-sm font-medium text-muted hover:border-red-200 hover:bg-red-50 hover:text-accent">{prompt}</button>)}</div>
              <form className="flex items-center gap-2" onSubmit={(e: FormEvent) => {e.preventDefault(); send(input)}}>
                <input ref={box} aria-label="Consulta al asistente" placeholder="Escribe una consulta sobre el municipio…" value={input} onChange={e => setInput(e.target.value)} className="min-h-11 min-w-0 flex-1 rounded-lg border border-line px-3 text-sm placeholder:text-muted"/>
                <button aria-label="Enviar consulta" title="Enviar consulta" className={`${primary} size-11 shrink-0 px-0`} disabled={!input.trim()}><Icon name="up" size={19}/></button>
              </form>
              <p className="mt-2 text-sm text-muted">Asistente local basado en reglas. La previsión no incluye meteorología del día.</p>
            </div>
          </section>
          <section aria-labelledby="resource-title" className={`${panel} min-w-0 overflow-hidden`}>
            <div className="flex items-center gap-3 border-b border-line px-5 py-3"><span className="grid size-10 place-items-center rounded-xl bg-[#f2f4f6] text-muted"><Icon name="people" size={21}/></span><div><h2 id="resource-title" className="text-base font-bold">Recursos del municipio</h2><p className="text-sm text-muted">{town} · {top ? disponibles.length + ' de ' + rows.length + ' con previsión' : 'Sin previsión'}</p></div></div>
            {laredo && <div className="px-5 pt-4 pb-2">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-[#f8f9fb] px-3.5 py-3">
                <div><p className="text-sm font-bold">8 torres de vigilancia</p>
                  <p className="mt-0.5 text-sm text-muted">2 embarcaciones · 1 ambulancia</p></div>
                {top && <button className="text-sm font-bold text-accent hover:underline" onClick={()=>simular(true)}>Simular</button>}
              </div>
            </div>}
            <div className="flex justify-between gap-2 px-5 pt-3 pb-1 text-xs font-bold tracking-[.1em] text-muted uppercase"><span>Puesto</span><span>Índice</span></div>
            {stationList()}
            <div className="border-t border-line px-5 py-2.5"><button className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-accent hover:underline" onClick={() => setView('risk')}>Ver detalle del índice <Icon name="chevron" size={16}/></button></div>
          </section>
        </div>}

        {view === 'risk' && <section className={`${panel} max-w-3xl overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4"><div><h2 className="text-lg font-bold">Prioridad por puesto · {town}</h2><p className="text-sm text-muted">{fechaLarga(date)} · {disponibles.length} de {rows.length} puestos con previsión.</p></div><button className={secondary} onClick={() => setView('chat')}><Icon name="chat" size={17}/>Ir al asistente</button></div>
          {stationList(true)}
        </section>}
        {view === 'scheme' && <EsquemaPuestos key={key} rows={rows} municipio={town} fecha={date}/>}
        {view === 'about' && <section className={`${panel} max-w-3xl space-y-5 p-5 sm:p-6`}>
          <div><h2 className="text-lg font-bold">Previsión estacional · {town}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">Los perfiles de 2026 usan los partes agregados de 2025. Para 2027 se usan 2025 y 2026. Se compara el mismo mes, separando fines de semana y días de lunes a viernes. No se utilizan observaciones del día ni meteorología futura.</p>
          </div>
          <dl className="grid gap-3 sm:grid-cols-2">{Object.entries(datos?.pesos ?? {}).map(([k,peso])=><div key={k} className="flex justify-between gap-3 rounded-lg border border-line bg-surface p-3 text-sm"><dt>{categorias[k]}</dt><dd className="font-bold">{peso} %</dd></div>)}</dl>
          <p className="text-sm leading-relaxed text-muted">Los pesos son supuestos. Se suavizan las tasas del puesto con 10 días de referencia municipal y las del periodo con 15 días del puesto. Cada aporte es el peso en puntos multiplicado por la tasa prevista y dividido por la suma de esa tasa y la media regional. El índice suma los aportes antes de redondear. Indica prioridad dentro del municipio, no probabilidad de rescate.</p>
          <p className="text-sm leading-relaxed text-muted">Se requieren al menos 20 días con servicio, alguna intervención histórica y días comparables. Los rescates son escasos. Con menos de 10 días comparables se advierte que la muestra es pequeña.</p>
          {municipio && <>
            <h3 className="font-bold">Validación en {town} · 2025 → 2026</h3>
            <p className="text-sm text-muted">{municipio.evaluados} de {municipio.total} puestos-día con servicio evaluados. El error absoluto medio mide partes por puesto y día. Un valor menor es mejor. Esta prueba evalúa frecuencias y no valida la clasificación de 2027.</p>
            {municipio.evaluados > 0 && <table className="w-full text-left text-sm"><thead><tr><th>Tipo</th><th>Modelo</th><th>Media de puesto sin calendario</th></tr></thead>
              <tbody>{Object.entries(municipio.metricas).map(([k,m])=><tr key={k} className="border-t border-line"><td className="py-2">{categorias[k]}</td><td>{m.mae.toFixed(5).replace('.',',')}</td><td>{m.mae_base.toFixed(5).replace('.',',')}</td></tr>)}</tbody>
            </table>}
            <p className="text-sm text-muted">Enlace con el contexto de servicio en 2025–2026 · {Object.entries(municipio.enlace).map(([k,v])=>categorias[k]+' '+(v===null?'sin partes':decimal(v)+' %')).join(' · ')}. Los partes sin enlace se conservan fuera del cálculo.</p>
          </>}
          <p className="text-sm text-muted">El escenario de Laredo usa 2 embarcaciones y 1 ambulancia indicadas por el equipo. La simulación conserva las tres unidades, no modifica coberturas ni emite órdenes. No hay dotaciones confirmadas para otros municipios.</p>
        </section>}

        {editar && laredo && top && <dialog aria-labelledby="sim-title" ref={e=>{ if(e && !e.open) e.showModal() }} onCancel={()=>simular(false)} className="m-auto w-[min(94%,510px)] rounded-2xl p-6 text-ink shadow-xl backdrop:bg-slate-900/40">
          <h2 id="sim-title" className="text-xl font-extrabold">Simular apoyos · Laredo</h2>
          <p className="mt-2 text-sm text-muted">{fechaLarga(date)} · Selecciona una torre de referencia para cada unidad. Se mantiene la cobertura de las ocho torres.</p>
          {unidades.map((unidad,i)=><label key={unidad} className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">{unidad}
            <select className="min-h-11 rounded-lg border border-line bg-white px-3" value={plan[i]} onChange={e=>guardar({...planes,[key]:plan.map((v,j)=>i===j?e.target.value:v)})}>
              <option value="">Sin asignar</option>{rows.map(s=><option key={s.nombre}>{s.nombre}</option>)}
            </select></label>)}
          <p className="my-4 rounded-lg bg-surface p-3 text-sm text-muted" aria-live="polite">{plan.filter(Boolean).length} de 3 unidades asignadas. Simulación local sin órdenes de movilización.</p>
          <div className="flex justify-between gap-3"><button className={secondary} onClick={()=>guardar({...planes,[key]:['','','']})}>Restablecer</button><button className={primary+' px-5'} onClick={()=>simular(false)}>Listo</button></div>
        </dialog>}

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-sm text-muted"><span className="flex items-center gap-2"><Icon name="shield" size={16}/>Prototipo no operativo · Requiere validación de Cruz Roja</span><span>Hackatón · Cantabria 2026</span></footer>
      </main>
    </div>
  </div>
}

export default App
