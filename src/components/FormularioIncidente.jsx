import { useEffect, useState } from 'react'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'

const PRIORIDADES = [
  { valor: 'Baja', ayuda: 'Se puede seguir usando' },
  { valor: 'Media', ayuda: 'Funciona con problemas' },
  { valor: 'Alta', ayuda: 'No se puede usar' },
]
const MAX_DESCRIPCION = 300
const VACIO = { numeroEquipo: '', descripcionFalla: '', reportadoPor: '', prioridad: 'Media' }

// Guarda: pide los datos del daño y crea un documento en "reporte_fallas".
export default function FormularioIncidente({ sala }) {
  const [datos, setDatos] = useState(VACIO)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState(null)

  // El mensaje de éxito se oculta solo a los 5 segundos.
  useEffect(() => {
    if (mensaje?.tipo !== 'ok') return
    const t = setTimeout(() => setMensaje(null), 5000)
    return () => clearTimeout(t)
  }, [mensaje])

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value })

  const guardar = async (e) => {
    e.preventDefault()
    if (!sala) return

    setGuardando(true)
    setMensaje(null)
    try {
      await addDoc(collection(db, 'reporte_fallas'), {
        salaId: sala.id,
        sala: sala.nombreSala,
        numeroEquipo: Number(datos.numeroEquipo),
        descripcionFalla: datos.descripcionFalla.trim(),
        reportadoPor: datos.reportadoPor.trim(),
        prioridad: datos.prioridad,
        estado: 'Pendiente',
        fechaReporte: serverTimestamp(),
      })
      setMensaje({
        tipo: 'ok',
        texto: `Listo. El equipo ${datos.numeroEquipo} de ${sala.nombreSala} quedó reportado.`,
      })
      // Se conserva el nombre para que pueda reportar otro equipo sin volver a escribirlo.
      setDatos({ ...VACIO, reportadoPor: datos.reportadoPor })
    } catch (e) {
      setMensaje({ tipo: 'error', texto: 'No se pudo guardar el reporte. ' + e.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form className="tarjeta" onSubmit={guardar}>
      <h2><span className="paso">2</span> Describe la falla</h2>

      {!sala && <p className="aviso">Elige primero una sala para llenar el reporte.</p>}

      <fieldset disabled={!sala || guardando}>
        <div className="campos-fila">
          <div className="campo">
            <label htmlFor="numeroEquipo">Número de equipo</label>
            <input id="numeroEquipo" name="numeroEquipo" type="number" inputMode="numeric"
              min="1" step="1" placeholder="Ej. 12"
              value={datos.numeroEquipo} onChange={cambiar} required />
          </div>

          <div className="campo">
            <label htmlFor="reportadoPor">Reportado por</label>
            <input id="reportadoPor" name="reportadoPor" type="text" autoComplete="name"
              placeholder="Tu nombre" value={datos.reportadoPor} onChange={cambiar} required />
          </div>
        </div>

        <div className="campo">
          <label htmlFor="descripcionFalla">¿Qué está fallando?</label>
          <textarea id="descripcionFalla" name="descripcionFalla" rows="3" minLength="10"
            maxLength={MAX_DESCRIPCION} placeholder="Ej. El monitor no enciende aunque el CPU sí prende."
            value={datos.descripcionFalla} onChange={cambiar} required />
          <small className="contador">{datos.descripcionFalla.length}/{MAX_DESCRIPCION}</small>
        </div>

        <div className="campo" role="radiogroup" aria-labelledby="etiqueta-prioridad">
          <span id="etiqueta-prioridad" className="etiqueta-campo">Prioridad</span>
          <div className="prioridades">
            {PRIORIDADES.map((p) => (
              <label key={p.valor} className={`prioridad ${p.valor.toLowerCase()}`}>
                <input type="radio" name="prioridad" value={p.valor}
                  checked={datos.prioridad === p.valor} onChange={cambiar} />
                <strong>{p.valor}</strong>
                <span>{p.ayuda}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="boton">
          {guardando ? 'Enviando reporte…' : 'Reportar falla'}
        </button>
      </fieldset>

      {mensaje && (
        <p className={`alerta ${mensaje.tipo}`} role={mensaje.tipo === 'error' ? 'alert' : 'status'}>
          {mensaje.texto}
        </p>
      )}
    </form>
  )
}
