# FleetTrackPro — Panel Admin (SaaS)

Proyecto React independiente para el panel de administración interno,
separado de tu web de clientes (mi-primer-react).

## Cómo correrlo

```bash
npm install
npm run dev
```

Se abre normalmente en http://localhost:5173

## Contenido

- `src/pages/Login.jsx` — login del admin (diagonal navy/teal, igual línea visual que tu otra web).
- `src/pages/Dashboard.jsx` — "Resumen SaaS": sidebar, header y KPIs (MRR, altas, churn) + gráfico de crecimiento MRR con Recharts.
- `src/components/` — Sidebar, Header y KpiCard reutilizables.
- `src/styles/tokens.css` — colores y tipografía centralizados (navy #0f1b3d, teal #14b8a6).
- `src/App.jsx` — ejemplo simple: muestra Login y al enviar pasa a Dashboard. Cuando tengas rutas (React Router) o el JWT real, reemplaza esta lógica.

## Pendiente (cuando conectes backend)

- `Dashboard.jsx`: el array `MRR_DATA` y los valores de las `KpiCard` son mock — reemplázalos por la respuesta de tu API.
- `Login.jsx`: `onSubmit({ email, password })` es donde va tu llamada real de autenticación.
