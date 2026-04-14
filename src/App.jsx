import React, { useState, useMemo } from 'react'
import SearchPanel from './components/SearchPanel.jsx'
import FilterBar from './components/FilterBar.jsx'
import StationList from './components/StationList.jsx'
import { fetchEstacionesPorProvincia, normalizarEstacion } from './services/api.js'
import {
  ordenarPorDistancia,
  ordenarPorPrecio,
  filtrarPorCarburante,
  filtrarPorMarcas,
} from './utils/geo.js'

export default function App() {

  // ─── Estado principal ──────────────────────────────────────────────────
  const [estaciones,          setEstaciones]          = useState(null)
  const [cargando,            setCargando]            = useState(false)
  const [error,               setError]               = useState(null)
  const [fechaDatos,          setFechaDatos]          = useState(null)
  const [posUsuario,          setPosUsuario]          = useState(null)
  const [radioKm,             setRadioKm]             = useState(10)

  // ─── Estado de filtros ─────────────────────────────────────────────────
  const [carburanteActivo,    setCarburanteActivo]    = useState(null)
  const [ordenActivo,         setOrdenActivo]         = useState('distancia')
  const [marcasSeleccionadas, setMarcasSeleccionadas] = useState([])
  const [modoListaNegra,      setModoListaNegra]      = useState(false)

  // ─── Búsqueda principal ────────────────────────────────────────────────
  async function handleBuscar({ idProvincia, lat, lng, radio }) {
    setCargando(true)
    setError(null)
    setEstaciones(null)
    setMarcasSeleccionadas([])
    setPosUsuario({ lat, lng })
    setRadioKm(radio)

    try {
      const { fecha, estaciones: raw } = await fetchEstacionesPorProvincia(idProvincia)
      setFechaDatos(fecha)

      const normalizadas = raw
        .map(normalizarEstacion)
        .filter(e => e.lat && e.lng)

      const conDistancia = ordenarPorDistancia(normalizadas, lat, lng)
      const enRadio = conDistancia.filter(e => e.distancia <= radio)

      setEstaciones(enRadio)
    } catch (err) {
      setError('Error al consultar la API. Inténtalo de nuevo.')
      console.error(err)
    } finally {
      setCargando(false)
    }
  }

  // ─── Marcas únicas ─────────────────────────────────────────────────────
  const marcasDisponibles = useMemo(() => {
    if (!estaciones) return []
    const set = new Set(estaciones.map(e => e.nombre))
    return [...set].sort()
  }, [estaciones])

  // ─── Filtros y ordenamiento ────────────────────────────────────────────
  const estacionesFiltradas = useMemo(() => {
    if (!estaciones) return null

    let resultado = [...estaciones]

    resultado = filtrarPorCarburante(resultado, carburanteActivo)
    resultado = filtrarPorMarcas(resultado, marcasSeleccionadas, modoListaNegra)

    if (ordenActivo === 'distancia') {
      resultado = resultado.sort((a, b) => a.distancia - b.distancia)
    } else if (ordenActivo === 'precio' && carburanteActivo) {
      resultado = ordenarPorPrecio(resultado, carburanteActivo)
    } else if (ordenActivo === 'nombre') {
      resultado = resultado.sort((a, b) => a.nombre.localeCompare(b.nombre))
    }

    return resultado
  }, [estaciones, carburanteActivo, ordenActivo, marcasSeleccionadas, modoListaNegra])

  // ─── Render ────────────────────────────────────────────────────────────
  return (
    <div className="app-wrapper">

      <header className="app-header">
        <h1>Gasolineras App</h1>
        {fechaDatos && (
          <span style={{ marginLeft: 'auto', fontSize: '0.78rem', opacity: 0.7 }}>
            Datos actualizados: {fechaDatos}
          </span>
        )}
      </header>

      <main className="app-main">

        <aside>
          <SearchPanel
            onBuscar={handleBuscar}
            cargando={cargando}
          />
        </aside>

        <section
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          {error && (
            <div className="error-msg" style={{ padding: '0.85rem 1rem' }}>
              ⚠️ {error}
            </div>
          )}

          {estaciones !== null && (
            <FilterBar
              carburanteActivo={carburanteActivo}
              onCarburanteChange={setCarburanteActivo}
              ordenActivo={ordenActivo}
              onOrdenChange={setOrdenActivo}
              marcas={marcasDisponibles}
              marcasSeleccionadas={marcasSeleccionadas}
              onMarcasChange={setMarcasSeleccionadas}
              modoListaNegra={modoListaNegra}
              onModoChange={setModoListaNegra}
              totalResultados={estaciones.length}
              totalFiltrados={estacionesFiltradas ? estacionesFiltradas.length : 0}
            />
          )}

          <StationList
            estaciones={estacionesFiltradas}
            cargando={cargando}
            carburanteActivo={carburanteActivo}
          />

        </section>

      </main>

      <footer className="app-footer">
        <p>
          Datos obtenidos de la{' '}
          
            href="https://datos.gob.es/es/catalogo/e05068001-precio-de-carburantes-en-las-gasolineras-espanolas"
            target="_blank"
            rel="noreferrer"
         <a>
            API REST del Ministerio para la Transformación Digital
          </a>
          {' '}· Actualización diaria
        </p>
      </footer>

    </div>
  )
}