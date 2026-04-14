import React from 'react'
import { estaAbierta } from '../services/api.js'
import { formatDistancia, formatPrecio } from '../utils/geo.js'
import '../styles/StationCard.css'

const PRECIO_LABELS = [
  { key: 'gasolina95',     label: 'G95'   },
  { key: 'gasolina98',     label: 'G98'   },
  { key: 'gasoleoA',       label: 'Diésel'},
  { key: 'gasoleoPremium', label: 'D.Prem'},
]

export default function StationCard({ estacion, carburanteActivo }) {
  const abierta = estaAbierta(estacion.horario)

  const precioDestacado = carburanteActivo
    ? estacion.precios[carburanteActivo]
    : estacion.precios.gasolina95 ?? estacion.precios.gasoleoA

  const badgeClass = abierta === true
    ? 'badge badge--open'
    : abierta === false
      ? 'badge badge--closed'
      : 'badge badge--unknown'

  const badgeText = abierta === true ? '🟢 Abierta' : abierta === false ? '🔴 Cerrada' : '⚪ Sin horario'

  return (
    <div className="station-card anim-fade-up">

      {/* Cabecera */}
      <div className="station-card__header">
        <div>
          <div className="station-card__name">{estacion.nombre}</div>
          <div className="station-card__address">
            📍 {estacion.direccion}, {estacion.municipio}
          </div>
        </div>
        <span className={badgeClass}>{badgeText}</span>
      </div>

      {/* Métricas destacadas */}
      <div className="station-card__metrics">
        {estacion.distancia !== undefined && (
          <div className="metric">
            <span className="metric__label">Distancia</span>
            <span className="metric__value metric__value--distance">
              {formatDistancia(estacion.distancia)}
            </span>
          </div>
        )}
        <div className="metric">
          <span className="metric__label">
            {carburanteActivo
              ? PRECIO_LABELS.find(p => p.key === carburanteActivo)?.label ?? 'Precio'
              : 'Precio ref.'}
          </span>
          <span className={`metric__value ${precioDestacado ? 'metric__value--price' : 'metric__value--null'}`}>
            {formatPrecio(precioDestacado)}
          </span>
        </div>
      </div>

      {/* Todos los precios disponibles */}
      <div className="station-card__prices">
        {PRECIO_LABELS.map(({ key, label }) => (
          <div key={key} className="price-tag">
            <span className="price-tag__name">{label}</span>
            <span className={`price-tag__val ${estacion.precios[key] === null ? 'price-tag__val--null' : ''}`}>
              {formatPrecio(estacion.precios[key])}
            </span>
          </div>
        ))}
      </div>

      {/* Footer */}
    <div className="station-card__footer">
        <span className="station-card__horario">
          🕐 {estacion.horario || 'Horario no disponible'}
        </span>
        <span>CP: {estacion.cp}</span>
      </div>
    </div>
  )
}