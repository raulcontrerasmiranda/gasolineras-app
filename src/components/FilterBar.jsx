import React from 'react'
import '../styles/FilterBar.css'

const CARBURANTES = [
  { label: 'Gasolina 95',  key: 'gasolina95' },
  { label: 'Gasolina 98',  key: 'gasolina98' },
  { label: 'Gasóleo A',    key: 'gasoleoA'   },
  { label: 'Gasóleo Prem', key: 'gasoleoPremium' },
]

const ORDENAR = [
  { label: 'Distancia (más cercana)',  value: 'distancia' },
  { label: 'Precio (más barata)',      value: 'precio'    },
  { label: 'Nombre (A-Z)',             value: 'nombre'    },
]

export default function FilterBar({
  carburanteActivo, onCarburanteChange,
  ordenActivo,      onOrdenChange,
  marcas,           marcasSeleccionadas, onMarcasChange,
  modoListaNegra,   onModoChange,
  totalResultados,  totalFiltrados,
}) {
  function toggleMarca(marca) {
    if (marcasSeleccionadas.includes(marca)) {
      onMarcasChange(marcasSeleccionadas.filter(m => m !== marca))
    } else {
      onMarcasChange([...marcasSeleccionadas, marca])
    }
  }

  return (
    <div className="filter-bar">

      {/* Tipo de carburante */}
      <div>
        <div className="filter-bar__title">Tipo de carburante</div>
        <div className="chips" style={{ marginTop: '0.6rem' }}>
          <span
            className={`chip ${!carburanteActivo ? 'chip--active' : ''}`}
            onClick={() => onCarburanteChange(null)}
          >
            Todos
          </span>
          {CARBURANTES.map(c => (
            <span
              key={c.key}
              className={`chip ${carburanteActivo === c.key ? 'chip--active' : ''}`}
              onClick={() => onCarburanteChange(c.key)}
            >
              {c.label}
            </span>
          ))}
        </div>
      </div>

      {/* Ordenamiento */}
      <div className="sort-row">
        <label>Ordenar por</label>
        <select value={ordenActivo} onChange={e => onOrdenChange(e.target.value)}>
          {ORDENAR.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Filtro por marcas */}
      {marcas.length > 0 && (
        <div>
          <div className="filter-bar__title" style={{ marginBottom: '0.5rem' }}>
            Filtrar por marca
          </div>

          {/* Toggle lista blanca / negra */}
          <div className="toggle-row" style={{ marginBottom: '0.6rem' }}>
            <label className="toggle">
              <input
                type="checkbox"
                checked={modoListaNegra}
                onChange={e => onModoChange(e.target.checked)}
              />
              <span className="toggle__slider" />
            </label>
            <span>
              {modoListaNegra
                ? '🚫 Excluir marcas seleccionadas'
                : '✅ Mostrar solo marcas seleccionadas'}
            </span>
          </div>

          <div className="chips">
            {marcas.slice(0, 20).map(marca => (
              <span
                key={marca}
                className={`chip ${marcasSeleccionadas.includes(marca) ? 'chip--active' : ''}`}
                onClick={() => toggleMarca(marca)}
              >
                {marca}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Contador de resultados */}
      {totalResultados > 0 && (
        <div className="results-count">
          Mostrando <strong>{totalFiltrados}</strong> de{' '}
          <strong>{totalResultados}</strong> gasolineras encontradas
        </div>
      )}
    </div>
  )
}