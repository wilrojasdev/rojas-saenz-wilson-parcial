import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../firebase'

const relativo = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })

// "hace 5 minutos", "ayer"… y la fecha completa si pasó más de una semana.
function tiempoRelativo(fecha) {
  if (!fecha) return 'ahora'
  const segundos = Math.round((fecha - Date.now()) / 1000)
  const pasos = [[60, 'second'], [60, 'minute'], [24, 'hour'], [7, 'day']]
  let valor = segundos
  for (const [limite, unidad] of pasos) {
    if (Math.abs(valor) < limite) return relativo.format(valor, unidad)
    valor = Math.round(valor / limite)
  }
  return fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Consulta en vivo: muestra los reportes de la sala elegida, los más recientes primero.
export default function ListaReportes({ sala }) {
  const [reportes, setReportes] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setReportes(null)
    const consulta = query(collection(db, 'reporte_fallas'), where('salaId', '==', sala.id))

    // onSnapshot devuelve la función para dejar de escuchar al cambiar de sala.
    return onSnapshot(
      consulta,
      (snapshot) => {
        const lista = snapshot.docs.map((d) => {
          // 'estimate' da una fecha provisional mientras el servidor confirma la real.
          const datos = d.data({ serverTimestamps: 'estimate' })
          return { id: d.id, ...datos, fecha: datos.fechaReporte?.toDate() }
        })
        // Se ordena aquí para no tener que crear un índice compuesto en Firestore.
        lista.sort((a, b) => (b.fecha ?? 0) - (a.fecha ?? 0))
        setReportes(lista)
        setError('')
      },
      (e) => setError('No se pudieron cargar los reportes: ' + e.message),
    )
  }, [sala.id])

  return (
    <section className="tarjeta" aria-live="polite">
      <h2>
        <span className="paso">3</span> Reportes de {sala.nombreSala}
      </h2>

      {error && <p className="alerta error">{error}</p>}
      {!error && reportes === null && <p className="ayuda">Cargando reportes…</p>}
      {!error && reportes?.length === 0 && (
        <div className="vacio">
          <strong>Sin reportes</strong>
          <span>Ningún equipo de esta sala tiene fallas reportadas.</span>
        </div>
      )}

      <ul className="reportes">
        {reportes?.map((r) => (
          <li key={r.id} className={`reporte ${r.prioridad?.toLowerCase()}`}>
            <div className="reporte-cabecera">
              <strong>Equipo {r.numeroEquipo}</strong>
              <span className={`etiqueta ${r.prioridad?.toLowerCase()}`}>{r.prioridad}</span>
              <span className="etiqueta estado">{r.estado ?? 'Sin estado'}</span>
            </div>
            <p>{r.descripcionFalla}</p>
            <small title={r.fecha?.toLocaleString('es-CO')}>
              {r.reportadoPor} · {tiempoRelativo(r.fecha)}
            </small>
          </li>
        ))}
      </ul>
    </section>
  )
}
