# Reporte de fallas · Salas de cómputo

Aplicación web en React + Vite (JavaScript) con Firebase Firestore. Cuando un equipo de una sala de sistemas falla, estudiantes o docentes reportan el daño asociado a la sala para que soporte técnico lo atienda.

## Colecciones en Firestore

- **salas_computo**: `nombreSala`, `bloque`, `equipos_Activos`
- **reporte_fallas**: `sala`, `numeroEquipo`, `descripcionFalla`, `reportadoPor`, `prioridad` (además `salaId`, `estado`, `fechaReporte`)

## Componentes

- `src/components/SelectorSala.jsx`: consulta `salas_computo` y permite elegir la sala (buscador, filtro por bloque).
- `src/components/FormularioIncidente.jsx`: pide los datos y guarda el reporte en `reporte_fallas`.
- `src/components/ListaReportes.jsx`: muestra en vivo los reportes de la sala elegida.

## Sitio publicado

https://wilrojasdev.github.io/rojas-saenz-wilson-parcial/

Se publica en GitHub Pages desde la rama `gh-pages`. Para actualizar el sitio:

```bash
npm run deploy
```

## Ejecutar

```bash
npm install
npm run dev
```

Para abrir la página con una sala ya elegida: `http://localhost:5173/?sala=sala-201`.

## Scripts de datos

```bash
node scripts/precargar-salas.mjs        # precarga las 4 salas
node scripts/salas-demo.mjs cargar      # agrega 46 salas de prueba
node scripts/salas-demo.mjs borrar      # borra las salas de prueba
```
