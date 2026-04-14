import React from 'react'

export default function LoadingSpinner({ mensaje = 'Cargando...' }) {
  return (
    <div className="spinner-wrapper">
      <div className="spinner" />
      <p className="spinner-msg">{mensaje}</p>
      <style>{`
        .spinner-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          padding: 3rem;
        }
        .spinner {
          width: 44px;
          height: 44px;
          border: 4px solid var(--color-border);
          border-top-color: var(--color-secondary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        .spinner-msg {
          font-size: 0.9rem;
          color: var(--color-muted);
        }
      `}</style>
    </div>
  )
}