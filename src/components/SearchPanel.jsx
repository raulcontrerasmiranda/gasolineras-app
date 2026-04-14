import React, { useState, useEffect } from 'react'
import { fetchProvincias } from '../services/api.js'
import { obtenerPosicionNavegador, obtenerPosicionPorIP } from '../utils/geo.js'
import '../styles/SearchPanel.css'

// ─── Coordenadas de capitales de provincia ────────────────────────────────
const CAPITALES = {
  '1':  { lat: 42.8467, lng: -2.6726 },  // Álava - Vitoria
  '2':  { lat: 38.9942, lng: -1.8585 },  // Albacete
  '3':  { lat: 38.3452, lng: -0.4810 },  // Alicante
  '4':  { lat: 36.8340, lng: -2.4637 },  // Almería
  '5':  { lat: 40.6567, lng: -4.6976 },  // Ávila
  '6':  { lat: 38.8794, lng: -6.9706 },  // Badajoz
  '7':  { lat: 39.5696, lng:  2.6502 },  // Baleares - Palma
  '8':  { lat: 41.3851, lng:  2.1734 },  // Barcelona
  '9':  { lat: 42.3440, lng: -3.6970 },  // Burgos
  '10': { lat: 39.4753, lng: -6.3724 },  // Cáceres
  '11': { lat: 36.5271, lng: -6.2886 },  // Cádiz
  '12': { lat: 39.9864, lng: -0.0513 },  // Castellón
  '13': { lat: 38.9848, lng: -3.9274 },  // Ciudad Real
  '14': { lat: 37.8845, lng: -4.7796 },  // Córdoba
  '15': { lat: 43.3623, lng: -8.4115 },  // A Coruña
  '16': { lat: 40.0704, lng: -2.1374 },  // Cuenca
  '17': { lat: 41.9794, lng:  2.8214 },  // Girona
  '18': { lat: 37.1773, lng: -3.5986 },  // Granada
  '19': { lat: 40.6328, lng: -3.1662 },  // Guadalajara
  '20': { lat: 43.3183, lng: -1.9812 },  // Gipuzkoa - San Sebastián
  '21': { lat: 37.2614, lng: -6.9447 },  // Huelva
  '22': { lat: 42.1401, lng: -0.4089 },  // Huesca
  '23': { lat: 37.7796, lng: -3.7849 },  // Jaén
  '24': { lat: 42.5987, lng: -5.5671 },  // León
  '25': { lat: 41.6176, lng:  0.6200 },  // Lleida
  '26': { lat: 42.4650, lng: -2.4456 },  // La Rioja - Logroño
  '27': { lat: 43.0097, lng: -7.5567 },  // Lugo
  '28': { lat: 40.4168, lng: -3.7038 },  // Madrid
  '29': { lat: 36.7213, lng: -4.4214 },  // Málaga
  '30': { lat: 37.9834, lng: -1.1299 },  // Murcia
  '31': { lat: 42.6954, lng: -1.6761 },  // Navarra - Pamplona
  '32': { lat: 42.3364, lng: -7.8640 },  // Ourense
  '33': { lat: 43.3614, lng: -5.8593 },  // Asturias - Oviedo
  '34': { lat: 42.0088, lng: -4.5288 },  // Palencia
  '35': { lat: 28.1235, lng: -15.4363 }, // Las Palmas
  '36': { lat: 42.4298, lng: -8.6446 },  // Pontevedra
  '37': { lat: 40.9701, lng: -5.6635 },  // Salamanca
  '38': { lat: 28.4636, lng: -16.2518 }, // Santa Cruz de Tenerife
  '39': { lat: 43.4623, lng: -3.8099 },  // Cantabria - Santander
  '40': { lat: 40.9429, lng: -4.1088 },  // Segovia
  '41': { lat: 37.3891, lng: -5.9845 },  // Sevilla
  '42': { lat: 41.7640, lng: -2.4653 },  // Soria
  '43': { lat: 41.1189, lng:  1.2445 },  // Tarragona
  '44': { lat: 40.3456, lng: -1.1065 },  // Teruel
  '45': { lat: 39.8628, lng: -4.0273 },  // Toledo
  '46': { lat: 39.4699, lng: -0.3763 },  // Valencia
  '47': { lat: 41.6523, lng: -4.7245 },  // Valladolid
  '48': { lat: 43.2630, lng: -2.9350 },  // Bizkaia - Bilbao
  '49': { lat: 41.5028, lng: -5.7446 },  // Zamora
  '50': { lat: 41.6561, lng: -0.8773 },  // Zaragoza
  '51': { lat: 35.8894, lng: -5.3213 },  // Ceuta
  '52': { lat: 35.2923, lng: -2.9381 },  // Melilla
}

// ─── Bounding boxes de provincias (lat_min, lat_max, lng_min, lng_max) ────
const BBOXES = {
  '1':  [42.60, 43.10, -3.20, -2.20],
  '2':  [38.40, 39.50, -2.70, -1.10],
  '3':  [37.80, 38.90, -1.10,  0.55],
  '4':  [36.70, 37.90, -3.10, -1.60],
  '5':  [40.20, 41.10, -5.60, -4.20],
  '6':  [37.90, 39.50, -7.60, -5.80],
  '7':  [38.60, 40.10,  1.10,  4.40],
  '8':  [41.00, 42.40,  0.70,  2.90],
  '9':  [41.70, 42.90, -4.50, -2.80],
  '10': [39.00, 40.50, -7.60, -5.50],
  '11': [35.90, 37.10, -6.50, -5.10],
  '12': [39.70, 40.80, -0.60,  0.60],
  '13': [38.40, 39.60, -5.00, -2.50],
  '14': [37.40, 38.70, -5.70, -4.00],
  '15': [42.70, 43.80, -9.30, -7.40],
  '16': [39.40, 40.80, -3.30, -1.40],
  '17': [41.60, 42.50,  2.10,  3.30],
  '18': [36.90, 37.90, -4.30, -2.80],
  '19': [40.40, 41.40, -3.20, -1.60],
  '20': [42.90, 43.50, -2.70, -1.70],
  '21': [37.00, 38.00, -7.60, -6.40],
  '22': [41.90, 43.00, -1.20,  0.80],
  '23': [37.40, 38.70, -4.70, -2.40],
  '24': [41.80, 43.00, -7.10, -4.70],
  '25': [41.20, 42.80, -0.10,  1.50],
  '26': [41.90, 42.70, -3.10, -1.70],
  '27': [42.40, 43.80, -7.90, -6.70],
  '28': [39.90, 41.20, -4.60, -3.00],
  '29': [36.40, 37.20, -5.30, -3.70],
  '30': [37.40, 38.80, -2.40, -0.60],
  '31': [41.90, 43.40, -2.60, -0.50],
  '32': [41.70, 42.70, -8.40, -6.80],
  '33': [42.90, 43.70, -7.20, -4.50],
  '34': [41.70, 42.90, -5.30, -3.80],
  '35': [27.60, 29.50,-16.00,-13.30],
  '36': [41.80, 42.80, -8.90, -7.70],
  '37': [40.20, 41.20, -6.90, -5.20],
  '38': [27.90, 29.50,-17.30,-15.90],
  '39': [42.80, 43.60, -4.90, -3.40],
  '40': [40.60, 41.50, -4.70, -3.50],
  '41': [36.90, 38.10, -7.00, -4.90],
  '42': [41.30, 42.20, -3.20, -1.80],
  '43': [40.60, 41.40,  0.20,  1.60],
  '44': [39.80, 41.10, -2.10,  0.10],
  '45': [39.10, 40.50, -5.60, -3.30],
  '46': [38.80, 40.10, -1.60,  0.10],
  '47': [41.00, 42.10, -5.60, -4.10],
  '48': [43.00, 43.60, -3.50, -2.40],
  '49': [41.00, 42.20, -6.90, -5.40],
  '50': [40.90, 42.80, -2.20,  0.30],
  '51': [35.80, 36.00, -5.40, -5.20],
  '52': [35.20, 35.40, -3.10, -2.80],
}

// ─── Detectar provincia por coordenadas ──────────────────────────────────
function detectarProvincia(lat, lng) {
  const latN = parseFloat(lat)
  const lngN = parseFloat(lng)
  for (const [id, [latMin, latMax, lngMin, lngMax]] of Object.entries(BBOXES)) {
    if (latN >= latMin && latN <= latMax && lngN >= lngMin && lngN <= lngMax) {
      return id
    }
  }
  return ''
}

export default function SearchPanel({ onBuscar, cargando }) {
  const [provincias,  setProvincias]  = useState([])
  const [provincia,   setProvincia]   = useState('28')  
  const [lat,         setLat]         = useState('40.4168')
  const [lng,         setLng]         = useState('-3.7038')
  const [radio,       setRadio]       = useState(10)
  const [geoStatus,   setGeoStatus]   = useState(null)
  const [error,       setError]       = useState(null)
  const [cargandoGeo, setCargandoGeo] = useState(false)
  const [provinciaFlash, setProvinciaFlash] = useState(false)
  const [slidersFlash,   setSlidersFlash]   = useState(false)

  useEffect(() => {
    fetchProvincias()
      .then(data => setProvincias(data))
      .catch(() => setError('No se pudieron cargar las provincias.'))
  }, [])

  // Provincia → Sliders: cuando cambia provincia, mover sliders a su capital
  function handleProvinciaChange(e) {
    const id = e.target.value
    setProvincia(id)
    if (id && CAPITALES[id]) {
      setLat(CAPITALES[id].lat.toString())
      setLng(CAPITALES[id].lng.toString())
      setSlidersFlash(true)
      setTimeout(() => setSlidersFlash(false), 600)
    }
  }

  function handleScrollProvincia(e) {
  e.preventDefault()
  if (provincias.length === 0) return
  const ids = provincias.map(p => p.IDPovincia)
  const idx = ids.indexOf(provincia)
  if (e.deltaY < 0) {
    // Scroll arriba → provincia anterior
    const newIdx = Math.max(0, idx - 1)
    const newId = ids[newIdx]
    setProvincia(newId)
    if (CAPITALES[newId]) {
      setLat(CAPITALES[newId].lat.toString())
      setLng(CAPITALES[newId].lng.toString())
      setSlidersFlash(true)
      setTimeout(() => setSlidersFlash(false), 600)
    }
  } else {
    // Scroll abajo → provincia siguiente
    const newIdx = Math.min(ids.length - 1, idx + 1)
    const newId = ids[newIdx]
    setProvincia(newId)
    if (CAPITALES[newId]) {
      setLat(CAPITALES[newId].lat.toString())
      setLng(CAPITALES[newId].lng.toString())
      setSlidersFlash(true)
      setTimeout(() => setSlidersFlash(false), 600)
    }
  }
}

  // Sliders → Provincia: cuando se mueve un slider, detectar provincia
  function handleLatChange(e) {
    const val = e.target.value
    setLat(val)
    const prov = detectarProvincia(val, lng)
    if (prov && prov !== provincia) {
      setProvincia(prov)
      setProvinciaFlash(true)
      setTimeout(() => setProvinciaFlash(false), 600)
    }
    
  }

  function handleLngChange(e) {
    const val = e.target.value
    setLng(val)
    const prov = detectarProvincia(lat, val)
    if (prov && prov !== provincia) {
      setProvincia(prov)
      setProvinciaFlash(true)
      setTimeout(() => setProvinciaFlash(false), 600)
    }
  }

  async function handleGeolocalizacion() {
    setError(null)
    setCargandoGeo(true)
    setGeoStatus('Obteniendo tu posición...')
    try {
      const pos = await obtenerPosicionNavegador()
      setLat(pos.lat.toFixed(6))
      setLng(pos.lng.toFixed(6))
      const prov = detectarProvincia(pos.lat, pos.lng)
      if (prov) setProvincia(prov)
      setGeoStatus(`Posición obtenida ✓ (precisión: ${Math.round(pos.precision)}m)`)
    } catch {
      try {
        setGeoStatus('Usando ubicación por IP...')
        const pos = await obtenerPosicionPorIP()
        setLat(pos.lat.toFixed(6))
        setLng(pos.lng.toFixed(6))
        const prov = detectarProvincia(pos.lat, pos.lng)
        if (prov) setProvincia(prov)
        setGeoStatus(`Posición por IP: ${pos.ciudad} ✓`)
      } catch {
        setError('No se pudo obtener la ubicación. Usa los sliders.')
        setGeoStatus(null)
      }
    } finally {
      setCargandoGeo(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!provincia) { setError('Selecciona una provincia.'); return }
    if (!lat || !lng) { setError('Ajusta las coordenadas.'); return }
    const latNum = parseFloat(lat)
    const lngNum = parseFloat(lng)
    if (isNaN(latNum) || isNaN(lngNum)) { setError('Coordenadas no válidas.'); return }
    onBuscar({ idProvincia: provincia, lat: latNum, lng: lngNum, radio: Number(radio) })
  }

  function handleScrollSlider(e, tipo) {
  e.preventDefault()
  const delta = e.deltaY < 0 ? 0.01 : -0.01
  if (tipo === 'lat') {
    const nuevo = Math.min(43.8, Math.max(36.0, parseFloat(lat) + delta))
    const val = nuevo.toFixed(4)
    setLat(val)
    const prov = detectarProvincia(val, lng)
    if (prov && prov !== provincia) {
      setProvincia(prov)
      setProvinciaFlash(true)
      setTimeout(() => setProvinciaFlash(false), 600)
    }
  } else {
    const nuevo = Math.min(4.3, Math.max(-9.3, parseFloat(lng) + delta))
    const val = nuevo.toFixed(4)
    setLng(val)
    const prov = detectarProvincia(lat, val)
    if (prov && prov !== provincia) {
      setProvincia(prov)
      setProvinciaFlash(true)
      setTimeout(() => setProvinciaFlash(false), 600)
    }
  }
}

  return (
    <form className="search-panel" onSubmit={handleSubmit}>

      <div className="search-panel__title">
        <span>🔍</span> Buscar gasolineras
      </div>

      <div className="field-group">
        <label>Provincia</label>
        <select
          value={provincia}
          onChange={handleProvinciaChange}
          onWheel={handleScrollProvincia}
          required
          className={provinciaFlash ? 'flash-highlight' : ''}>
          <option value="">Selecciona una provincia...</option>
          {provincias.map(p => (
            <option key={p.IDPovincia} value={p.IDPovincia}>
              {p.Provincia}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="btn btn--geo"
        onClick={handleGeolocalizacion}
        disabled={cargandoGeo}
      >
        {cargandoGeo ? '⏳ Obteniendo posición...' : ' Usar mi ubicación actual'}
      </button>

      {geoStatus && (
        <p style={{ fontSize: '0.8rem', color: 'var(--color-secondary)' }}>
          {geoStatus}
        </p>
      )}

      <div className="divider">o ajusta manualmente</div>

      <div className={`field-group ${slidersFlash ? 'flash-highlight' : ''}`}>
        <label>Latitud: {parseFloat(lat).toFixed(4)}°</label>
        <input
          type="range"
          min="36.0" max="43.8" step="0.0001"
          value={lat}
          onChange={handleLatChange}
          onWheel={e => handleScrollSlider(e, 'lat')}
          style={{ accentColor: 'var(--color-secondary)' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--color-muted)' }}>
          <span>36.0° Sur</span>
          <span>43.8° Norte</span>
        </div>
      </div>

      <div className={`field-group ${slidersFlash ? 'flash-highlight' : ''}`}>
        <label>Longitud: {parseFloat(lng).toFixed(4)}°</label>
        <input
          type="range"
          min="-9.3" max="4.3" step="0.0001"
          value={lng}
          onChange={handleLngChange}
          onWheel={e => handleScrollSlider(e, 'lng')}
          style={{ accentColor: 'var(--color-secondary)' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--color-muted)' }}>
          <span>-9.3° Oeste</span>
          <span>4.3° Este</span>
        </div>
      </div>

      <div className="field-group">
        <label>Radio de búsqueda: {radio} km</label>
        <input
          type="range"
          min="1" max="50" step="1"
          value={radio}
          onChange={e => setRadio(e.target.value)}
          onWheel={e => {
                e.preventDefault()
                const delta = e.deltaY < 0 ? 1 : -1
                setRadio(prev => Math.min(50, Math.max(1, Number(prev) + delta)))
            }}
          style={{ accentColor: 'var(--color-secondary)' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--color-muted)' }}>
          <span>1 km</span>
          <span>50 km</span>
        </div>
      </div>

      {error && (
        <div className="error-msg">⚠️ {error}</div>
      )}

      <button
        type="submit"
        className="btn btn--primary"
        disabled={cargando}
      >
        {cargando ? '⏳ Buscando...' : ' Buscar gasolineras'}
      </button>

    </form>
  )
}