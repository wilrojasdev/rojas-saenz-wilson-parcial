import { useState } from 'react'
import SelectorSala from './components/SelectorSala'
import FormularioIncidente from './components/FormularioIncidente'
import ListaReportes from './components/ListaReportes'

// Sala que viene en el enlace, ej. http://localhost:5174/?sala=sala-201 (útil para un QR en cada sala).
const salaDelEnlace = new URLSearchParams(window.location.search).get('sala')

export default function App() {
  const [sala, setSala] = useState(null)

  const elegirSala = (nueva) => {
    setSala(nueva)
    // La URL refleja la sala elegida, así el enlace se puede copiar y compartir.
    const url = new URL(window.location.href)
    url.searchParams.set('sala', nueva.id)
    window.history.replaceState(null, '', url)
  }

  return (
    <>
      <header className="cabecera">
        <div className="contenedor">
          <svg className="logo" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="12" rx="2" />
            <path d="M8 20h8M12 16v4" />
          </svg>
          <div>
            <h1>Reporte de fallas</h1>
            <p>Salas de cómputo · Soporte técnico</p>
          </div>
        </div>
      </header>

      <main className="contenedor columnas">
        <div className="columna">
          <SelectorSala salaSeleccionada={sala} onSeleccionar={elegirSala} salaInicialId={salaDelEnlace} />
          <FormularioIncidente sala={sala} />
        </div>

        <aside className="columna lateral">
          {sala ? (
            <ListaReportes sala={sala} />
          ) : (
            <section className="tarjeta vacio">
              <strong>Historial de la sala</strong>
              <span>Cuando elijas una sala verás aquí los equipos que ya tienen fallas reportadas.</span>
            </section>
          )}
        </aside>
      </main>
    </>
  )
}
