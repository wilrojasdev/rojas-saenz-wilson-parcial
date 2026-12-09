// Salas de prueba para ver el selector con muchas salas.
//   node scripts/salas-demo.mjs cargar   -> crea 46 salas (total 50 con las 4 originales)
//   node scripts/salas-demo.mjs borrar   -> borra solo las salas cuyo ID empieza por "demo-"
import { collection, doc, getDocs, terminate, writeBatch } from 'firebase/firestore'
import { db } from '../src/firebase.js'

const accion = process.argv[2]
const salasRef = collection(db, 'salas_computo')
const batch = writeBatch(db)

if (accion === 'cargar') {
  const bloques = ['A', 'B', 'C', 'D', 'E']
  let creadas = 0
  for (const bloque of bloques) {
    for (let piso = 1; piso <= 3 && creadas < 46; piso++) {
      for (let n = 1; n <= 4 && creadas < 46; n++) {
        const numero = `${piso}0${n}`
        // Se saltan las que ya existen como originales (Sala 101/102 en A, 201 en B).
        if ((bloque === 'A' && ['101', '102'].includes(numero)) || (bloque === 'B' && numero === '201')) continue
        batch.set(doc(salasRef, `demo-${bloque.toLowerCase()}-${numero}`), {
          nombreSala: `Sala ${bloque}-${numero}`,
          bloque,
          equipos_Activos: 15 + ((piso * 7 + n * 3) % 21),
        })
        creadas++
      }
    }
  }
  await batch.commit()
  console.log('creadas:', creadas)
} else if (accion === 'borrar') {
  const snap = await getDocs(salasRef)
  const demo = snap.docs.filter((d) => d.id.startsWith('demo-'))
  demo.forEach((d) => batch.delete(d.ref))
  await batch.commit()
  console.log('borradas:', demo.length)
} else {
  console.log('Uso: node scripts/salas-demo.mjs cargar|borrar')
}

console.log('total en salas_computo:', (await getDocs(salasRef)).size)
await terminate(db)
