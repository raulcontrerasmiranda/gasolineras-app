# Gasolineras App

Aplicacion web desarrollada con **React 18 + Vite** para localizar gasolineras en España, consultar precios de carburantes en tiempo real y filtrar resultados por tipo de combustible o marca comercial.

> **Nota geografica:** la API del Ministerio cubre exclusivamente el territorio español. La aplicacion esta customizada para esa geografia: los controles de coordenadas abarcan latitud 36.0-43.8 y longitud -9.3 a 4.3, cubriendo España continental, Baleares, Ceuta y Melilla.

## Caracteristicas

- Geolocalizacion automatica del navegador con fallback por IP
- Sliders de coordenadas que cubren todo el territorio español
- Sincronizacion bidireccional: al seleccionar provincia los sliders saltan a su capital, y al mover los sliders la provincia se detecta automaticamente
- Animacion de flash en el control afectado para indicar cambios automaticos
- Scroll del raton para manipular sliders y selector de provincia sin hacer clic
- Precios actualizados diariamente desde la API REST del Ministerio
- Filtros por tipo de carburante (Gasolina 95, 98, Gasoleo A y Premium)
- Filtro de marcas con modo lista blanca o lista negra
- Ordenacion por distancia, precio o nombre
- Indicador de abierto/cerrado calculado en tiempo real desde el horario
- Diseño responsive para movil y escritorio

## Tecnologias

- [React 18](https://react.dev/)
- [Vite 5](https://vitejs.dev/)
- API REST - Ministerio para la Transformacion Digital y Funcion Publica
- Formula de Haversine para calculo de distancias
- Geolocation API del navegador + fallback ipapi.co

## Instalacion

```bash
npm install
npm run dev
```

Abre el navegador en `http://localhost:3000`

## Uso

1. Selecciona una provincia en el menu desplegable - los sliders de coordenadas saltan automaticamente a su capital
2. Ajusta tu posicion exacta con los sliders de latitud y longitud, o pulsa Usar mi ubicacion actual
3. Configura el radio de busqueda (1-50 km)
4. Pulsa Buscar gasolineras
5. Filtra por tipo de carburante, marca o cambia el ordenamiento en la barra de resultados

> **Acceso desde fuera de España:** si accedes desde otro pais (por ejemplo Mexico), la geolocalizacion automatica no coincidira con ninguna provincia española. Usa el selector de provincia o los sliders para posicionarte manualmente.

## Ejemplos de coordenadas

| Ciudad    | Latitud | Longitud |
|-----------|---------|----------|
| Madrid    | 40.4168 | -3.7038  |
| Barcelona | 41.3851 |  2.1734  |
| Bilbao    | 43.2630 | -2.9350  |
| Sevilla   | 37.3891 | -5.9845  |
| Valencia  | 39.4699 | -0.3763  |

## Estructura del proyecto

```
gasolineras-app/
├── src/
│   ├── App.jsx                  # Componente raiz y estado global
│   ├── components/
│   │   ├── SearchPanel.jsx      # Panel de busqueda con sliders y geolocalizacion
│   │   ├── FilterBar.jsx        # Filtros por carburante, orden y marca
│   │   ├── StationList.jsx      # Lista de resultados
│   │   ├── StationCard.jsx      # Tarjeta individual de gasolinera
│   │   └── LoadingSpinner.jsx   # Indicador de carga
│   ├── services/
│   │   └── api.js               # Llamadas AJAX a la API REST
│   ├── utils/
│   │   └── geo.js               # Haversine, geolocalizacion y filtros
│   └── styles/                  # CSS por componente y animaciones
└── vite.config.js               # Proxy CORS para la API del Ministerio
```

## Fuente de datos

Ministerio para la Transformacion Digital y Funcion Publica. (2013). *Precio de carburantes en las gasolineras españolas.* Gobierno de España.
https://datos.gob.es/es/catalogo/e05068001-precio-de-carburantes-en-las-gasolineras-espanolas

## Licencia

MIT