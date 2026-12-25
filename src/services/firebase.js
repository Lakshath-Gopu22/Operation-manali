// Firebase bootstrap for real-time cross-device sync.
// Supports both Realtime Database (rtdb) and Cloud Firestore (firestore).
import { initializeApp, getApps } from 'firebase/app'

const env = import.meta.env

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  databaseURL: env.VITE_FIREBASE_DATABASE_URL?.trim(),
  projectId: env.VITE_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: env.VITE_FIREBASE_APP_ID?.trim(),
}

export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId && (config.databaseURL || config.appId))

export const firebaseDbType = (() => {
  const forced = env.VITE_FIREBASE_DB_TYPE?.trim().toLowerCase()
  if (forced === 'rtdb' || forced === 'firestore') return forced
  return config.databaseURL ? 'rtdb' : 'firestore'
})()

export function getFirebaseApp() {
  if (!isFirebaseConfigured) return null
  return getApps().length ? getApps()[0] : initializeApp(config)
}

export const firebaseProjectId = config.projectId || ''
