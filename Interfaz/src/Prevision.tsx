import { useState } from 'react'

type Perfil = { n: number; indice: number }
type Datos = {
  municipios: Record<string, Record<string, Record<string, Perfil>>>
  anio: number
  sintetico: boolean
  evaluados: number
  total: number
}

export default function Prevision() {
  const [datos, actualizar] = useState<Datos>()
  const [municipio, elegir] = useState('')
  const [fecha, cambiar] = useState('2026-08-15')
  const [error, avisar] = useState(false)

  async function abrir(archivo: File) {
    actualizar(undefined)
    avisar(false)
    try {
      const d: Datos = JSON.parse(await archivo.text())
      const nombres = Object.keys(d.municipios)
      if (d.anio !== 2026 || !nombres.length || !Number.isInteger(d.total) ||
          !Number.isInteger(d.evaluados) || typeof d.sintetico !== 'boolean') throw Error()
      for (const puestos of Object.values(d.municipios)) {
        for (const perfiles of Object.values(puestos)) {
          for (const p of Object.values(perfiles)) {
            if (!Number.isFinite(p.indice) || !Number.isInteger(p.n)) throw Error()
          }
        }
      }
      elegir(nombres[0])
      actualizar(d)
    } catch { avisar(true) }
  }

  const dia = new Date(fecha + 'T00:00:00Z')
  const clave = String((dia.getUTCMonth()+1)*10 + Number([0,6].includes(dia.getUTCDay())))
  const filas = Object.entries(datos?.municipios[municipio] ?? {})
    .map(([nombre, perfiles]) => ({ nombre, perfil: dia.getUTCFullYear() === 2026 ? perfiles[clave] : undefined }))
    .sort((a,b) => (b.perfil?.indice ?? -1) - (a.perfil?.indice ?? -1))

  return <section className="max-w-3xl space-y-5 rounded-2xl border border-line bg-white p-6">
    <label className="block font-bold">Abrir prevision.json local
      <input type="file" accept=".json" className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:bg-accent file:px-4 file:py-2 file:text-white"
        onChange={e => { const archivo = e.target.files?.[0]; if (archivo) abrir(archivo) }}/>
    </label>
    {error && <p role="alert">Archivo incompatible. Genera los perfiles con pipeline/ejecutar.py.</p>}
    {!datos && <p>Ejecuta <code>python pipeline/ejecutar.py</code> y selecciona el archivo generado en outputs. Se procesa en este navegador.</p>}
    {datos && <>
      <p className="text-sm font-bold text-accent">{datos.sintetico ? 'Datos sintéticos' : 'Agregados locales'} · Validación 2026 · {datos.evaluados} de {datos.total} puestos-día evaluados</p>
      <div className="flex flex-wrap gap-4">
        <label>Municipio<select className="block rounded-lg border p-2 capitalize" value={municipio} onChange={e => elegir(e.target.value)}>
          {Object.keys(datos.municipios).map(m => <option key={m}>{m}</option>)}
        </select></label>
        <label>Fecha<input className="block rounded-lg border p-2" type="date" min="2026-06-01" max="2026-09-30" value={fecha} onChange={e => cambiar(e.target.value)}/></label>
      </div>
      <table className="w-full text-left text-sm">
        <thead><tr><th>Puesto</th><th>Prioridad / 100</th><th>Días comparables</th></tr></thead>
        <tbody>{filas.map(({nombre, perfil}) => <tr key={nombre} className="border-t border-line">
          <td className="py-3 capitalize">{nombre}</td><td className="font-bold">{perfil?.indice ?? 'Sin datos suficientes'}</td>
          <td>{perfil ? perfil.n + (perfil.n < 10 ? ' · Muestra pequeña' : '') : '—'}</td>
        </tr>)}</tbody>
      </table>
      <p className="text-sm text-muted">Histórico de 2025 por puesto, mes y tipo de día (laborable o fin de semana). Pesos supuestos de rescates 35 %, traumatismos 20 %, medusas 20 %, patologías e intoxicaciones 15 % y pez araña 10 %. Menos de 10 días comparables indica mayor incertidumbre. La puntuación orienta la revisión humana y no expresa una probabilidad.</p>
    </>}
  </section>
}
