// Precarga 4 documentos en la colección "salas_computo".
// Usa IDs fijos: si se ejecuta de nuevo, sobrescribe los mismos 4 documentos.
import { doc, writeBatch, getDocs, collection, terminate } from 'firebase/firestore'
import { db } from '../src/firebase.js'

const salas = {
  'sala-101': { nombreSala: 'Sala 101', bloque: 'A', equipos_Activos: 30 },
  'sala-102': { nombreSala: 'Sala 102', bloque: 'A', equipos_Activos: 25 },
  'sala-201': { nombreSala: 'Sala 201', bloque: 'B', equipos_Activos: 20 },
  'lab-redes': { nombreSala: 'Laboratorio de Redes', bloque: 'C', equipos_Activos: 15 },
}

const batch = writeBatch(db)
for (const [id, datos] of Object.entries(salas)) batch.set(doc(db, 'salas_computo', id), datos)
await batch.commit()

const snap = await getDocs(collection(db, 'salas_computo'))
snap.forEach((d) => console.log(d.id, d.data()))
await terminate(db)
