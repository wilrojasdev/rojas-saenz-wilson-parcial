import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// Proyecto Firebase: casaluthier-65e5b
const firebaseConfig = {
  apiKey: 'AIzaSyAXlTRhRTgS60pbCDhGhzvO3_q9MQWK9m8',
  authDomain: 'casaluthier-65e5b.firebaseapp.com',
  projectId: 'casaluthier-65e5b',
  storageBucket: 'casaluthier-65e5b.firebasestorage.app',
  messagingSenderId: '1063157127829',
  appId: '1:1063157127829:web:0b6810d1131c428f0e199c',
}

export const db = getFirestore(initializeApp(firebaseConfig))
