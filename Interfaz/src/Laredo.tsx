import { useEffect, useState } from 'react'
import { Ambulance, Anchor, ArrowLeft, ArrowRight, BookOpen, CalendarDays, ChevronRight, CircleHelp, LifeBuoy, MapPin, Ship, TowerControl, X } from 'lucide-react'

type Perfil = { n: number; indice: number; factores: Record<string,number> }
type Torre = { num: number; dias: number; perfiles: Record<string,Perfil> }
type Datos = {
  modelos: Record<string,Torre[]>
  pesos: Record<string,number>
  enlace: Record<string,number>
  evaluados: number
  total: number
  metricas: Record<string,{mae:number; mae_base:number}>
}
const nombres: Record<string,string> = { rescates:'Rescates', trauma:'Traumatismos', medusa:'Medusas', pez:'Pez araña', patologias:'Patologías e intoxicaciones' }
const decimal = (n:number) => n.toFixed(1).replace('.', ',')
const tarjeta = 'rounded-2xl bg-white border border-[#dfe5eb] overflow-hidden shadow-[0_3px_8px_#19365104]'
const boton = 'flex items-center justify-center rounded-lg border border-slate-200 bg-white size-10 hover:bg-slate-100 disabled:opacity-30'
const diaLargo = (d:Date) => d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric', month:'long',year:'numeric',timeZone:'UTC'})

function Costa() {
  return <svg viewBox="0 0 480 156" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 hidden h-full w-[440px] md:block">
    <defs><linearGradient id="luz"><stop stopColor="#e4f4fa"/><stop offset="1" stopColor="#e4f4fa" stopOpacity="0"/></linearGradient></defs>
    <circle cx="359" cy="67" r="44" fill="#ffcf83"/>
    <path d="M0 94L105 59 141 72 187 53 239 70 274 64 341 91 412 65 452 47 480 54V117H0" fill="#abd6dd"/>
    <path d="M315 99Q356 74 395 81L431 69 456 71 480 57V110H315" fill="#559bac"/>
    <path d="M0 92H480V156H0" fill="#5fb6c8"/>
    <path d="M125 105Q230 97 350 105T480 102V156H50" fill="#268ca8"/>
    <path d="M75 132Q140 105 283 119T480 116V156H75" fill="#9adbd9"/>
    <path d="M164 156Q207 120 344 130T480 121V156" fill="#fff1d2" stroke="white" strokeWidth="4"/>
    <path d="M156 99h44m43 10h52m86-8h32m-10 11h34m-237 12h28" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    <path d="M244 35q8-2 12 4 5-9 12-9m-49 14q6-1 9 3 3-6 10-7" stroke="#1b5266" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    <g stroke="#193e50" strokeWidth="4" strokeLinejoin="round">
      <path d="M333 138l13-58h40l12 58m-60-16 55-32m-50 0 51 31M326 86h76" fill="none"/>
      <path d="M331 83V52h61v31z" fill="#fff8eb" strokeWidth="2"/>
      <path d="M325 54l8-10h59l9 10zM330 71h62v13h-62z" fill="#d93140" stroke="none"/>
      <path d="M336 62h51" strokeWidth="10"/>
      <path d="M350 56v12m19 0V56" stroke="white" strokeWidth="3"/>
      <path d="M356 44V13" strokeWidth="2"/>
      <path d="M355 14q-15-6-28 1t-17 2v17q9 2 17-2t28-2" stroke="none" fill="#d93140"/>
      <path d="M310 137l25-49m-15 49 25-49m-11 6h7m-12 5h10m-15 8h11m-16 9h11m-16 9h11" strokeWidth="2.5"/>
    </g>
    <path d="M0 0h209v156H0" fill="url(#luz)"/>
  </svg>
}

export default function Laredo({volver}:{volver:()=>void}) {
  const [datos, cargar] = useState<Datos>()
  const [error, fallo] = useState(false)
  const [fecha, cambiar] = useState('2027-08-15')
  const [seleccion, elegir] = useState<number>()
  const [panel, abrir] = useState<'metodo'|'recursos'|null>(null)
  const [planes, guardar] = useState<Record<string,string[]>>({})
  const integrado = document.getElementById('laredo')
  useEffect(() => {
    if (integrado) cargar(JSON.parse(integrado.textContent!))
    else fetch('/laredo.json').then(r => r.json()).then(cargar).catch(() => fallo(true))
  }, [integrado])
  const dia = new Date(fecha + 'T12:00Z')
  const fin = [0,6].includes(dia.getUTCDay())
  const segmento = String((dia.getUTCMonth()+1)*10 + Number(fin))
  const temporada = dia.getUTCFullYear()
  const torres = (datos?.modelos[temporada] ?? []).map(t => ({...t, perfil:t.perfiles[segmento]}))
    .sort((a,b) => (b.perfil?.indice ?? -1) - (a.perfil?.indice ?? -1))
  const primera = torres[0]
  const activa = torres.find(t => t.num === seleccion) ?? primera
  const perfil = activa?.perfil
  const factores = Object.entries(perfil?.factores ?? {}).sort((a,b) => b[1]-a[1])
  const plan = planes[fecha] ?? ['','','']
  const actualiza = (f:string) => { if (f) { cambiar(f); elegir(undefined) } }
  const mover = (n:number) => actualiza(new Date(dia.getTime()+n*86400000).toISOString().slice(0,10))

  return <div className="min-h-screen bg-[#f5f7fa] text-[#152e43]">
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1250px] items-center justify-between gap-3 px-4 py-3.5 sm:px-7">
        <div className="flex items-center gap-3"><svg viewBox="0 0 30 30" className="size-8" aria-hidden="true"><path fill="#dc192d" d="M10 0h10v10h10v10H20v10H10V20H0V10h10z"/></svg>
          <div className="text-[17px] font-extrabold tracking-tight">Cruz Roja <span className="font-medium">Cantabria</span></div>
          <span className="ml-3 hidden border-l border-line pl-5 text-sm font-semibold text-muted md:block">Central de socorrismo</span>
        </div>
        <div className="flex items-center gap-4 text-sm font-bold">
          {!integrado && <button className="hidden text-muted hover:underline lg:block" onClick={volver}>Otras demos</button>}
          <button onClick={()=>abrir('metodo')} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 hover:bg-slate-50"><BookOpen size={16}/> <span className="hidden sm:inline">Metodología</span><span className="sm:hidden">Método</span></button>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-[1250px] px-4 py-5 sm:px-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-[30px]">Previsión de socorrismo</h1>
        <div className="flex items-center gap-1.5">
          <button className={boton} aria-label="Día anterior" onClick={()=>mover(-1)}><ArrowLeft size={17}/></button>
          <label className="relative flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-bold">
            <CalendarDays size={17} className="text-accent"/><span className="first-letter:uppercase">{diaLargo(dia)}</span>
            <input aria-label="Fecha de previsión" type="date" className="absolute inset-0 w-full cursor-pointer opacity-0" value={fecha} onClick={e=>e.currentTarget.showPicker?.()} onChange={e=>actualiza(e.target.value)}/>
          </label>
          <button className={boton} aria-label="Día siguiente" onClick={()=>mover(1)}><ArrowRight size={17}/></button>
        </div>
      </div>
      <section className="relative mb-4 overflow-hidden rounded-2xl bg-[#e4f4fa] px-5 py-5 sm:px-7">
        <Costa/>
        <div className="relative w-fit rounded-lg bg-[#e4f4fa]/95 pr-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-[#13647a] uppercase"><MapPin size={15}/> Laredo · Antes de la apertura</div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-[29px]" aria-live="polite">{!datos ? error ? 'Faltan los perfiles locales' : 'Cargando previsión…' : primera?.perfil ? 'Primera prioridad · Torre '+primera.num : 'Sin datos suficientes'}</h2>
          <p className="mt-1.5 text-sm font-medium">{primera?.perfil ? 'Histórico real de '+(temporada===2027?'2025 y 2026':'2025')+' · '+ (fin?'Fin de semana':'Lunes a viernes')+' · Sin meteorología futura' : error ? 'Genera outputs/laredo.json con scripts/04_laredo.py.' : 'Selecciona de junio a septiembre de 2026 o 2027.'}</p>
        </div>
      </section>
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold">
        <span className="flex items-center gap-2"><TowerControl className="text-[#21728b]" size={20}/>8 torres</span>
        <span className="flex items-center gap-2"><Ship className="text-[#21728b]" size={20}/>2 embarcaciones</span>
        <span className="flex items-center gap-2"><Ambulance className="text-accent" size={20}/>1 ambulancia</span>
        <button className="flex items-center gap-2 font-extrabold text-accent hover:underline sm:ml-auto" onClick={()=>abrir('recursos')}>{plan.some(Boolean)?'Ver simulación':'Simular apoyos'}<ArrowRight size={16}/></button>
      </div>
      {!primera?.perfil ? <button className="rounded-lg bg-accent px-4 py-3 font-bold text-white" onClick={()=>actualiza('2027-08-15')}>Volver al 15 de agosto de 2027</button> :
      <div className="grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className={tarjeta}>
          <div className="flex items-center justify-between gap-2 px-5 py-4"><h2 className="text-lg font-extrabold">Prioridad por torre</h2><span className="text-xs font-semibold text-muted">Índice de 0 a 100</span></div>
          <div className="grid grid-cols-[32px_1fr_80px_18px] gap-2 bg-[#f7f9fb] px-5 py-2 text-xs font-bold text-muted sm:grid-cols-[32px_105px_1fr_80px_18px]">
            <span>N.º</span><span>Puesto</span><span className="hidden sm:block">Índice previsto</span><span className="text-right">Días base</span>
          </div>
          {torres.map((t,i) => <button key={t.num} aria-pressed={t.num===activa.num} onClick={()=>elegir(t.num)}
            className={'grid min-h-11 w-full grid-cols-[32px_1fr_80px_18px] items-center gap-2 border-t border-line px-5 text-left text-sm sm:grid-cols-[32px_105px_1fr_80px_18px] '+(t.num===activa.num?'bg-[#fff3f4] shadow-[inset_3px_0_#c51f37]':'hover:bg-slate-50')}>
            <span className="text-xs font-bold text-muted">{i+1}</span><span className="font-extrabold">Torre {t.num}<span className="ml-3 sm:hidden">{t.perfil?decimal(t.perfil.indice):'—'}</span></span>
            <span className="hidden items-center gap-3 sm:flex"><span className="h-2 flex-1 overflow-hidden rounded-full bg-[#e9eef2]"><span className={'block h-full rounded-full '+(i===0?'bg-[#ca253e]':'bg-[#33829c]')} style={{width:(t.perfil?.indice??0)+'%'}}/></span>
            <b className="w-10 text-right tabular-nums">{t.perfil?decimal(t.perfil.indice):'—'}</b></span>
            <span className="text-right font-medium text-muted">{t.perfil?.n ?? 'Sin datos'}</span><ChevronRight size={16} className="text-slate-400"/>
          </button>)}
        </section>
        <section className={tarjeta+' p-5'} aria-live="polite">
          <div className="flex items-center gap-2 text-xs font-extrabold tracking-widest text-[#13647a] uppercase"><LifeBuoy size={16}/>Detalle del puesto</div>
          <div className="mt-3 flex items-center justify-between"><h2 className="text-2xl font-extrabold">Torre {activa.num}</h2><strong className="text-3xl tracking-tight">{perfil?decimal(perfil.indice):'—'}<span className="text-base font-medium text-muted"> / 100</span></strong></div>
          {!perfil ? <p>Sin datos suficientes</p> : <>
            <p className="my-3 text-sm leading-relaxed text-muted">La categoría <b className="text-ink">«{nombres[factores[0][0]]}»</b> aporta más puntos que las demás. El índice compara prioridades dentro de Laredo.</p>
            <h3 className="mb-2 border-t border-line pt-3 text-sm font-extrabold">Aportación al índice</h3>
            {factores.map(([k,n])=><div key={k} className="flex items-center gap-2 py-1 text-[13px] font-medium">
              <span className="flex-1">{nombres[k]}</span><span className="h-1.5 w-1/4 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-[#267b91]" style={{width:n/35*100+'%'}}/></span><b className="w-16 text-right tabular-nums">{decimal(n)} pts</b></div>)}
            <div className="mt-4 rounded-xl bg-[#f1f5f8] p-3 text-[13px] leading-relaxed">
              <b>{perfil.n} días comparables de {activa.dias} con servicio</b>
              <p>{perfil.n<10?'Muestra pequeña. ':''}Mismo mes y tipo de día. Los rescates son escasos y la estimación es incierta.</p>
            </div>
            <button className="mt-3 flex items-center gap-2 text-[13px] font-bold text-accent hover:underline" onClick={()=>abrir('metodo')}><CircleHelp size={15}/>Ver cálculo y validación</button>
          </>}
        </section>
      </div>}
      <footer className="mt-4 flex flex-wrap justify-between gap-2 text-xs font-medium text-muted"><span>Fuente · Partes agregados de Cruz Roja Cantabria · Modelo estacional experimental</span><span>Apoyo a la coordinación · Requiere revisión humana</span></footer>
    </main>
    {panel && datos && <dialog open ref={el=>{if(el && !el.matches(':modal')){el.close();el.showModal()}}} onCancel={()=>abrir(null)} className="fixed inset-0 m-auto max-h-[88vh] w-[min(94%,570px)] rounded-2xl p-6 text-ink shadow-xl backdrop:bg-[#112a41]/45">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">{panel==='metodo'?'Cálculo y validación':'Simular apoyos en Laredo'}</h2><button className={boton} onClick={()=>abrir(null)} aria-label="Cerrar"><X size={18}/></button></div>
      {panel==='metodo'? <div className="space-y-3 text-sm leading-relaxed">
        <p>Se estima la frecuencia de partes por torre usando temporadas anteriores, mes y fin de semana. Las tasas se suavizan con 10 días de referencia municipal y 15 de la propia torre. No se usan partes del día objetivo.</p>
        <p>Para cada factor se divide la tasa prevista entre esa tasa más la media histórica regional y se multiplica por su peso. La suma redondeada da el índice. No indica una probabilidad.</p>
        <p><b>Pesos supuestos</b> · {Object.entries(datos.pesos).map(([k,v])=>nombres[k]+' '+v+' %').join(' · ')}</p>
        <h3 className="font-extrabold">Prueba en Laredo · 2025 → 2026</h3>
        <p>{datos.evaluados} de {datos.total} puestos-día con servicio evaluados. Error absoluto medio en partes por torre y día. Menos es mejor.</p>
        <table className="w-full text-left"><thead><tr><th>Tipo</th><th>Modelo</th><th>Media de torre¹</th></tr></thead><tbody>{Object.entries(datos.metricas).map(([k,m])=><tr key={k} className="border-t border-line"><td className="py-2 capitalize">{k}</td><td>{String(m.mae).replace('.',',')}</td><td>{String(m.mae_base).replace('.',',')}</td></tr>)}</tbody></table>
        <p>¹ Media suavizada sin calendario. El modelo mejora ligeramente en curas y empeora en rescates. La prueba mide frecuencias, no valida el orden de prioridad de 2027.</p>
        <p>Enlace con servicio en Laredo, 2025–2026 · Curas {decimal(datos.enlace.curas)} % · Rescates {decimal(datos.enlace.rescates)} %. Los partes sin contexto quedan fuera del cálculo. Sin historial suficiente se muestra «Sin datos».</p>
      </div>:<div className="space-y-4 text-sm">
        <p className="flex items-center gap-2 font-bold"><Anchor size={17}/>{diaLargo(dia)}</p>
        <p>Escenario de presentación con dos embarcaciones y una ambulancia. Selecciona una torre de referencia para cada unidad. Las ocho torres mantienen su cobertura.</p>
        {['Embarcación 1','Embarcación 2','Ambulancia'].map((nombre,i)=><label key={nombre} className="flex flex-wrap items-center justify-between gap-2 font-bold">{nombre}
          <select className="rounded-lg border border-line p-2" value={plan[i]} onChange={e=>guardar({...planes,[fecha]:plan.map((v,j)=>i===j?e.target.value:v)})}>
            <option value="">Sin asignar</option>{torres.map(t=><option key={t.num} value={t.num}>Torre {t.num}</option>)}
          </select></label>)}
        <p className="rounded-lg bg-slate-100 p-3">{plan.filter(Boolean).length} de 3 unidades asignadas. Simulación local sin órdenes de movilización ni validación de disponibilidad.</p>
        <div className="flex justify-between"><button className="font-bold" onClick={()=>guardar({...planes,[fecha]:['','','']})}>Restablecer</button><button className="rounded-lg bg-accent px-5 py-3 font-bold text-white" onClick={()=>abrir(null)}>Listo</button></div>
      </div>}
    </dialog>}
  </div>
}
