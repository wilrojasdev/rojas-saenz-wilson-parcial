import { useEffect, useMemo, useRef, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'

// Minúsculas y sin tildes, para que "laboratorio" encuentre "Laboratorio" y "redes" encuentre "Redes".
const normalizar = (texto) =>
  texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// Orden natural: "Sala 2" antes que "Sala 10".
const comparar = (a, b) => a.localeCompare(b, 'es', { numeric: true })

// Consulta: lee los documentos de "salas_computo" y deja elegir una.
// Con muchas salas: buscador, filtro por bloque y lista compacta con scroll propio.
export default function SelectorSala({ salaSeleccionada, onSeleccionar, salaInicialId }) {
  const [salas, setSalas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [bloque, setBloque] = useState('Todos')
  const [cambiando, setCambiando] = useState(false)
  const buscador = useRef(null)

  useEffect(() => {
    const cargarSalas = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'salas_computo'))
        const lista = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => comparar(a.bloque, b.bloque) || comparar(a.nombreSala, b.nombreSala))
        setSalas(lista)

        // Sala que viene en el enlace (?sala=...), por ejemplo desde un código QR.
        if (salaInicialId) {
          const inicial = lista.find((s) => s.id === salaInicialId)
          if (inicial) onSeleccionar(inicial)
          else setError(`La sala del enlace ("${salaInicialId}") no existe. Elige una de la lista.`)
        }
      } catch (e) {
        setError('No se pudieron cargar las salas: ' + e.message)
      } finally {
        setCargando(false)
      }
    }
    cargarSalas()
    // Solo se consulta una vez al abrir la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const bloques = useMemo(() => ['Todos', ...new Set(salas.map((s) => s.bloque))], [salas])

  const filtradas = useMemo(() => {
    const texto = normalizar(busqueda.trim())
    return salas.filter(
      (s) =>
        (bloque === 'Todos' || s.bloque === bloque) &&
        normalizar(`${s.nombreSala} bloque ${s.bloque}`).includes(texto),
    )
  }, [salas, busqueda, bloque])

  const elegir = (sala) => {
    onSeleccionar(sala)
    setCambiando(false)
    setBusqueda('')
    setError('')
  }

  const abrirLista = () => {
    setCambiando(true)
    // Se enfoca el buscador cuando ya está en pantalla.
    setTimeout(() => buscador.current?.focus(), 0)
  }

  // Con una sala elegida, el selector se pliega a una sola línea.
  if (salaSeleccionada && !cambiando) {
    return (
      <section className="tarjeta">
        <h2><span className="paso listo">✓</span> Sala del incidente</h2>
        <div className="sala-elegida">
          <div>
            <strong>{salaSeleccionada.nombreSala}</strong>
            <span>Bloque {salaSeleccionada.bloque} · {salaSeleccionada.equipos_Activos} equipos activos</span>
          </div>
          <button type="button" className="boton-secundario" onClick={abrirLista}>Cambiar</button>
        </div>
      </section>
    )
  }

  return (
    <section className="tarjeta">
      <h2><span className="paso">1</span> ¿En qué sala ocurrió?</h2>

      {error && <p className="alerta error">{error}</p>}

      <input
        ref={buscador}
        type="search"
        className="buscador"
        placeholder="Buscar sala o bloque…"
        aria-label="Buscar sala o bloque"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        // Enter elige la primera sala que coincide.
        onKeyDown={(e) => e.key === 'Enter' && filtradas[0] && elegir(filtradas[0])}
        disabled={cargando}
      />

      <div className="bloques" role="group" aria-label="Filtrar por bloque">
        {bloques.map((b) => (
          <button key={b} type="button" aria-pressed={bloque === b}
            className={`chip ${bloque === b ? 'activo' : ''}`} onClick={() => setBloque(b)}>
            {b === 'Todos' ? 'Todos' : `Bloque ${b}`}
          </button>
        ))}
      </div>

      <div className="lista-salas" role="radiogroup" aria-label="Sala del incidente">
        {cargando && [1, 2, 3, 4, 5].map((n) => <div key={n} className="fila-sala esqueleto" aria-hidden="true" />)}

        {!cargando && filtradas.length === 0 && (
          <p className="ayuda sin-resultados">Ninguna sala coincide con «{busqueda}».</p>
        )}

        {filtradas.map((s) => (
          <button key={s.id} type="button" role="radio"
            aria-checked={salaSeleccionada?.id === s.id}
            className={`fila-sala ${salaSeleccionada?.id === s.id ? 'activa' : ''}`}
            onClick={() => elegir(s)}>
            <strong>{s.nombreSala}</strong>
            <span>Bloque {s.bloque}</span>
            <span className="equipos">{s.equipos_Activos} equipos</span>
          </button>
        ))}
      </div>

      {!cargando && (
        <small className="resumen">
          Mostrando {filtradas.length} de {salas.length} salas
          {salaSeleccionada && (
            <button type="button" className="enlace" onClick={() => setCambiando(false)}>
              Cancelar y seguir con {salaSeleccionada.nombreSala}
            </button>
          )}
        </small>
      )}
    </section>
  )
}
