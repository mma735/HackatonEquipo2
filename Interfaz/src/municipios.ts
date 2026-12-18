export type Perfil = { n: number; indice: number; factores: Record<string, number> }
type Puesto = { nombre: string; dias: number; perfiles: Record<string, Perfil> }
export type Fila = { nombre: string; dias: number; perfil?: Perfil }
export type Municipio = {
  modelos: Record<string, Puesto[]>
  evaluados: number
  total: number
  metricas: Record<string, { mae: number; mae_base: number }>
  enlace: Record<string, number | null>
}
export type Datos = { municipios: Record<string, Municipio>; pesos: Record<string, number> }
export const categorias: Record<string, string> = {
  trauma: 'Traumatismos', medusa: 'Medusas', pez: 'Pez araña',
  patologias: 'Patologías e intoxicaciones', rescates: 'Rescates', curas: 'Curas',
}
export const decimal = (n: number) => n.toFixed(1).replace('.', ',')
export const fechaLarga = (fecha: string) => fecha
  ? new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(fecha + 'T12:00Z'))
  : 'Sin fecha'

export function puestos(municipio: Municipio | undefined, fecha: string): Fila[] {
  if (!municipio || !fecha) return []
  const dia = new Date(fecha + 'T12:00Z')
  const finde = [0, 6].includes(dia.getUTCDay())
  const clave = String((dia.getUTCMonth() + 1) * 10 + Number(finde))
  const lista = municipio.modelos[dia.getUTCFullYear()] ?? []
  return lista.map(p => ({ nombre: p.nombre, dias: p.dias, perfil: p.perfiles[clave] }))
    .sort((a, b) => (b.perfil?.indice ?? -1) - (a.perfil?.indice ?? -1))
}

export function factores(perfil: Perfil) {
  return Object.entries(perfil.factores).sort((a, b) => b[1] - a[1])
}

export function resumen(fila: Fila) {
  const perfil = fila.perfil
  if (!perfil) return fila.nombre + ' no tiene datos suficientes para esta fecha.'
  const principales = factores(perfil).slice(0, 2).map(([k, n]) => categorias[k] + ' (' + decimal(n) + ' pts)')
  return fila.nombre + ' obtiene ' + decimal(perfil.indice) + '/100. Los factores principales son ' +
    principales.join(' y ') + '. La estimación se basa en ' + perfil.n + ' días comparables de ' +
    fila.dias + ' con servicio.' + (perfil.n < 10 ? ' La muestra es pequeña.' : '')
}
