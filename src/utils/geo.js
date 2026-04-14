// ─── Fórmula de Haversine ──────────────────────────────────────────────────
// Calcula la distancia en km entre dos coordenadas geográficas
export function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371 // Radio de la Tierra en km
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function toRad(deg) {
  return (deg * Math.PI) / 180
}

// ─── Geolocalización del navegador ────────────────────────────────────────
export function obtenerPosicionNavegador() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Tu navegador no soporta geolocalización.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        precision: pos.coords.accuracy
      }),
      (err) => {
        const mensajes = {
          1: 'Permiso de geolocalización denegado.',
          2: 'No se pudo obtener la posición.',
          3: 'Tiempo de espera agotado.'
        }
        reject(new Error(mensajes[err.code] || 'Error de geolocalización.'))
      },
      { timeout: 10000, maximumAge: 60000, enableHighAccuracy: true }
    )
  })
}

// ─── Geolocalización por IP (fallback) ────────────────────────────────────
export async function obtenerPosicionPorIP() {
  const res = await fetch('https://ipapi.co/json/')
  if (!res.ok) throw new Error('No se pudo obtener la posición por IP.')
  const data = await res.json()
  return {
    lat: data.latitude,
    lng: data.longitude,
    ciudad: data.city,
    precision: null
  }
}

// ─── Ordenar estaciones por distancia ─────────────────────────────────────
export function ordenarPorDistancia(estaciones, lat, lng) {
  return estaciones
    .filter(e => e.lat && e.lng)
    .map(e => ({
      ...e,
      distancia: haversine(lat, lng, e.lat, e.lng)
    }))
    .sort((a, b) => a.distancia - b.distancia)
}

// ─── Ordenar estaciones por precio de un carburante ───────────────────────
export function ordenarPorPrecio(estaciones, precioKey) {
  return [...estaciones].sort((a, b) => {
    const pa = a.precios[precioKey]
    const pb = b.precios[precioKey]
    if (pa === null) return 1
    if (pb === null) return -1
    return pa - pb
  })
}

// ─── Filtrar por carburante disponible ────────────────────────────────────
export function filtrarPorCarburante(estaciones, precioKey) {
  if (!precioKey) return estaciones
  return estaciones.filter(e => e.precios[precioKey] !== null)
}

// ─── Filtrar por marcas ───────────────────────────────────────────────────
export function filtrarPorMarcas(estaciones, marcasSeleccionadas, modoListaNegra) {
  if (!marcasSeleccionadas || marcasSeleccionadas.length === 0) return estaciones

  const marcasNorm = marcasSeleccionadas.map(m => m.toUpperCase())

  if (modoListaNegra) {
    // Excluir las marcas seleccionadas
    return estaciones.filter(e => !marcasNorm.includes(e.nombre.toUpperCase()))
  } else {
    // Incluir solo las marcas seleccionadas
    return estaciones.filter(e => marcasNorm.includes(e.nombre.toUpperCase()))
  }
}

// ─── Formatear distancia ──────────────────────────────────────────────────
export function formatDistancia(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toFixed(1)} km`
}

// ─── Formatear precio ─────────────────────────────────────────────────────
export function formatPrecio(precio) {
  if (precio === null) return '—'
  return `${precio.toFixed(3)} €/L`
}