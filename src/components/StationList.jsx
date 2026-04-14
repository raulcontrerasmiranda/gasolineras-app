import React from 'react'
import StationCard from './StationCard.jsx'
import LoadingSpinner from './LoadingSpinner.jsx'

export default function StationList({ estaciones, cargando, carburanteActivo }) {
  if (cargando) {
    return <LoadingSpinner mensaje="Consultando la API del Ministerio..." />
  }

  if (!estaciones) {
    return (
      <div className="empty-state anim-fade-in">
        <span className="icon">⛽</span>
        <h3>Encuentra gasolineras cerca de ti</h3>
        <p>Selecciona tu provincia, indica tu ubicación y pulsa buscar.</p>
      </div>
    )
  }

  if (estaciones.length === 0) {
    return (
      <div className="empty-state anim-fade-in">
        <span className="icon">🔍</span>
        <h3>Sin resultados</h3>
        <p>No hay gasolineras con los filtros actuales. Prueba a ampliar el radio o cambiar los filtros.</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {estaciones.map(estacion => (
        <StationCard
          key={estacion.id}
          estacion={estacion}
          carburanteActivo={carburanteActivo}
        />
      ))}
    </div>
  )
}