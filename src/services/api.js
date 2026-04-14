// ─── Endpoints base ────────────────────────────────────────────────────────
const isProd = import.meta.env.PROD
const BASE = isProd
  ? 'https://corsproxy.io/?https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes'
  : '/api'

// Tipos de carburante con su clave exacta en la respuesta de la API
export const CARBURANTES = {
  'Gasolina 95 E5':      'Precio Gasolina 95 E5',
  'Gasolina 98 E5':      'Precio Gasolina 98 E5',
  'Gasóleo A':           'Precio Gasoleo A',
  'Gasóleo Premium':     'Precio Gasoleo Premium',
  'Gas Natural Comprim.':'Precio Gas Natural Comprimido',
  'Hidrogeno':           'Precio Hidrogeno',
}

// ─── Obtener lista de provincias ───────────────────────────────────────────
export async function fetchProvincias() {
  const res = await fetch(`${BASE}/Listados/Provincias/`, {
    headers: { 'Accept': 'application/json' }
  })
  if (!res.ok) throw new Error(`Error al obtener provincias: ${res.status}`)
  const data = await res.json()
  // La API devuelve un array directo de objetos { IDPovincia, Provincia }
  return data
}

// ─── Obtener gasolineras por provincia ────────────────────────────────────
export async function fetchEstacionesPorProvincia(idProvincia) {
  const res = await fetch(`${BASE}/EstacionesTerrestres/FiltroProvincia/${idProvincia}`, {
    headers: { 'Accept': 'application/json' }
  })
  if (!res.ok) throw new Error(`Error al obtener estaciones: ${res.status}`)
  const data = await res.json()
  // La API devuelve { Fecha, ListaEESSPrecio: [...] }
  return {
    fecha: data.Fecha,
    estaciones: data.ListaEESSPrecio || []
  }
}

// ─── Normalizar una estación ───────────────────────────────────────────────
// Convierte los campos de la API (con espacios y comas) a un objeto limpio
export function normalizarEstacion(raw) {
  const parsePrecio = (val) => {
    if (!val || val.trim() === '') return null
    return parseFloat(val.replace(',', '.'))
  }

  return {
    id:           raw['IDEESS'],
    nombre:       raw['Rótulo']?.trim() || 'Sin nombre',
    direccion:    raw['Dirección']?.trim() || '',
    municipio:    raw['Municipio']?.trim() || '',
    provincia:    raw['Provincia']?.trim() || '',
    cp:           raw['C.P.']?.trim() || '',
    lat:          parseFloat(raw['Latitud']?.replace(',', '.')) || null,
    lng:          parseFloat(raw['Longitud (WGS84)']?.replace(',', '.')) || null,
    horario:      raw['Horario']?.trim() || '',
    tipoVenta:    raw['Tipo Venta']?.trim() || '',
    precios: {
      gasolina95:     parsePrecio(raw['Precio Gasolina 95 E5']),
      gasolina98:     parsePrecio(raw['Precio Gasolina 98 E5']),
      gasoleoA:       parsePrecio(raw['Precio Gasoleo A']),
      gasoleoPremium: parsePrecio(raw['Precio Gasoleo Premium']),
      gnc:            parsePrecio(raw['Precio Gas Natural Comprimido']),
      hidrogeno:      parsePrecio(raw['Precio Hidrogeno']),
    }
  }
}

// ─── Mapa de claves de precio ──────────────────────────────────────────────
export const PRECIO_KEY = {
  'Gasolina 95 E5':       'gasolina95',
  'Gasolina 98 E5':       'gasolina98',
  'Gasóleo A':            'gasoleoA',
  'Gasóleo Premium':      'gasoleoPremium',
  'Gas Natural Comprim.': 'gnc',
  'Hidrogeno':            'hidrogeno',
}

// ─── Verificar si una estación está abierta ahora ─────────────────────────
export function estaAbierta(horario) {
  if (!horario) return null
  const h = horario.toUpperCase()

  // Horario 24 horas
  if (h.includes('L-D') && h.includes('24H')) return true
  if (h === '24H' || h === 'L-D: 24H') return true

  const ahora = new Date()
  const diaSemana = ahora.getDay() // 0=Dom, 1=Lun, ..., 6=Sab
  const horaActual = ahora.getHours() * 60 + ahora.getMinutes()

  // Intentar parsear formato "L-V: 08:00-22:00; S: 09:00-21:00"
  const bloques = horario.split(';').map(b => b.trim())

  for (const bloque of bloques) {
    const match = bloque.match(/([^:]+):\s*(\d{2}):(\d{2})-(\d{2}):(\d{2})/)
    if (!match) continue

    const [, dias, hIni, mIni, hFin, mFin] = match
    const inicio = parseInt(hIni) * 60 + parseInt(mIni)
    const fin    = parseInt(hFin) * 60 + parseInt(mFin)
    const dStr   = dias.toUpperCase().trim()

    const cubre = (
      (dStr.includes('L-D')) ||
      (dStr.includes('L-V') && diaSemana >= 1 && diaSemana <= 5) ||
      (dStr.includes('L-S') && diaSemana >= 1 && diaSemana <= 6) ||
      (dStr.includes('S')   && diaSemana === 6) ||
      (dStr.includes('D')   && diaSemana === 0)
    )

    if (cubre && horaActual >= inicio && horaActual <= fin) return true
  }

  return false
}