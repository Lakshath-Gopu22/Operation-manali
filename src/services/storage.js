// Unified persistence layer: instant localStorage cache + real-time Firebase sync.
// Works seamlessly in both Firebase Realtime Database (rtdb) and Cloud Firestore (firestore).
import { MEMBERS, CHECKLIST, PER_PERSON, SAMPLE_DATA } from '../config/tripConfig'
import { firebaseDbType, getFirebaseApp, isFirebaseConfigured } from './firebase'

const DATA = 'om.data.v2'
const SESSION = 'om.session.v2'
const ROOT_PATH = 'om_trip'

export const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

// Safe slug IDs (no '/', '.', '#', '$', '[', ']') so Firebase RTDB keys stay valid.
export const defaultItems = () =>
  Object.entries(CHECKLIST).flatMap(([cat, list], gi) =>
    list.map((label, ii) => ({ id: `item_${gi}_${ii}`, cat, label, order: gi * 100 + ii })),
  )

export function seed() {
  const paid = [PER_PERSON, PER_PERSON, 7000, 5000, PER_PERSON, 3000, 0, 4500, 2000]
  const status = ['verified', 'verified', 'verified', 'pending', 'pending', 'verified', 'unpaid', 'pending', 'verified']
  return {
    members: MEMBERS.map((m, i) => ({
      id: m.id,
      name: m.name,
      paid: SAMPLE_DATA ? (paid[i] ?? 0) : 0,
      status: SAMPLE_DATA ? (status[i] ?? 'unpaid') : 'unpaid',
      ref: '',
      date: SAMPLE_DATA && paid[i] ? '2026-12-10' : '',
    })),
    expenses: SAMPLE_DATA ? [
      { id: 'e1', title: 'Package advance (sample)', category: 'Package', amount: 18000, date: '2026-12-12', vendor: 'Tour operator', notes: 'Booking advance' },
      { id: 'e2', title: 'CBE → NDLS tickets (sample)', category: 'Trains', amount: 9000, date: '2026-12-15', vendor: 'IRCTC', notes: '9 passengers' },
      { id: 'e3', title: 'Planning meet snacks (sample)', category: 'Food', amount: 640, date: '2026-12-18', vendor: 'Cafe', notes: '' },
    ] : [],
    items: defaultItems(),
    checks: {}, // { userId: { itemId: true } }
  }
}

const toMap = (arr) => Object.fromEntries((arr || []).map((x) => [x.id, x]))

// Serialize app state into Firebase-safe maps (arrays become id-keyed objects).
function serialize(data) {
  return {
    members: toMap(data.members),
    expenses: toMap(data.expenses),
    items: toMap(data.items),
    checks: data.checks || {},
    updatedAt: Date.now(),
  }
}

// Reconstruct ordered arrays from Firebase snapshot objects.
function deserialize(raw) {
  if (!raw || typeof raw !== 'object') return seed()
  const memberMap = Array.isArray(raw.members) ? toMap(raw.members) : (raw.members || {})
  const members = MEMBERS.map((cfg) => {
    const saved = memberMap[cfg.id]
    return {
      id: cfg.id,
      name: saved?.name || cfg.name,
      paid: Number(saved?.paid ?? 0),
      status: saved?.status || 'unpaid',
      ref: saved?.ref || '',
      date: saved?.date || '',
    }
  })

  const expenseSource = raw.expenses ? (Array.isArray(raw.expenses) ? raw.expenses : Object.values(raw.expenses)) : []
  const expenses = expenseSource
    .filter(Boolean)
    .map((e) => ({ ...e, amount: Number(e.amount || 0) }))

  const itemSource = raw.items ? (Array.isArray(raw.items) ? raw.items : Object.values(raw.items)) : defaultItems()
  const items = itemSource
    .filter(Boolean)
    .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999))

  return {
    members,
    expenses,
    items,
    checks: raw.checks || {},
  }
}

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false } }

export const loadData = () => {
  const cached = read(DATA)
  if (!cached) return seed()
  // Ensure every member from tripConfig exists in cached data
  return deserialize(cached)
}
export const saveData = (data) => write(DATA, data)
export const loadSession = () => read(SESSION)
export const saveSession = (id) => write(SESSION, id)

// Compute a minimal JSON-equal check
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Build multi-path patch object for RTDB so concurrent edits on different phones never overwrite each other.
function diffPatch(prev, next) {
  const patch = {}
  const pMem = toMap(prev.members)
  const nMem = toMap(next.members)
  for (const [id, m] of Object.entries(nMem)) {
    if (!same(pMem[id], m)) patch[`members/${id}`] = m
  }

  const pExp = toMap(prev.expenses)
  const nExp = toMap(next.expenses)
  for (const id of new Set([...Object.keys(pExp), ...Object.keys(nExp)])) {
    if (!nExp[id]) patch[`expenses/${id}`] = null
    else if (!same(pExp[id], nExp[id])) patch[`expenses/${id}`] = nExp[id]
  }

  const pItems = toMap(prev.items)
  const nItems = toMap(next.items)
  for (const id of new Set([...Object.keys(pItems), ...Object.keys(nItems)])) {
    if (!nItems[id]) patch[`items/${id}`] = null
    else if (!same(pItems[id], nItems[id])) patch[`items/${id}`] = nItems[id]
  }

  const pChecks = prev.checks || {}
  const nChecks = next.checks || {}
  for (const userId of new Set([...Object.keys(pChecks), ...Object.keys(nChecks)])) {
    const pm = pChecks[userId] || {}
    const nm = nChecks[userId] || {}
    for (const itemId of new Set([...Object.keys(pm), ...Object.keys(nm)])) {
      if (Boolean(pm[itemId]) !== Boolean(nm[itemId])) {
        patch[`checks/${userId}/${itemId}`] = Boolean(nm[itemId])
      }
    }
  }

  if (Object.keys(patch).length) patch.updatedAt = Date.now()
  return patch
}

// Subscribe to live Firebase updates. Returns an unsubscribe function.
export function subscribeRemoteData(onData, onStatus) {
  if (!isFirebaseConfigured) {
    onStatus?.({ mode: 'local', state: 'unconfigured', dbType: null })
    return () => {}
  }

  let unsub = () => {}
  let cancelled = false
  onStatus?.({ mode: 'firebase', state: 'connecting', dbType: firebaseDbType })

  ;(async () => {
    try {
      const app = getFirebaseApp()
      if (firebaseDbType === 'rtdb') {
        const { getDatabase, ref, onValue, set } = await import('firebase/database')
        if (cancelled) return
        const db = getDatabase(app)
        const rootRef = ref(db, ROOT_PATH)
        unsub = onValue(
          rootRef,
          (snap) => {
            if (!snap.exists()) {
              const initial = seed()
              set(rootRef, serialize(initial)).catch(() => {})
              onData(initial)
            } else {
              onData(deserialize(snap.val()))
            }
            onStatus?.({ mode: 'firebase', state: 'live', dbType: 'rtdb' })
          },
          (err) => {
            onStatus?.({ mode: 'firebase', state: 'error', dbType: 'rtdb', error: err.message })
          },
        )
      } else {
        const { getFirestore, doc, onSnapshot, setDoc } = await import('firebase/firestore')
        if (cancelled) return
        const db = getFirestore(app)
        const docRef = doc(db, ROOT_PATH, 'state')
        unsub = onSnapshot(
          docRef,
          (snap) => {
            if (!snap.exists()) {
              const initial = seed()
              setDoc(docRef, serialize(initial)).catch(() => {})
              onData(initial)
            } else {
              onData(deserialize(snap.data()))
            }
            onStatus?.({ mode: 'firebase', state: 'live', dbType: 'firestore' })
          },
          (err) => {
            onStatus?.({ mode: 'firebase', state: 'error', dbType: 'firestore', error: err.message })
          },
        )
      }
    } catch (err) {
      onStatus?.({ mode: 'firebase', state: 'error', dbType: firebaseDbType, error: err.message })
    }
  })()

  return () => {
    cancelled = true
    unsub()
  }
}

// Push a diff (or full reset) to Firebase.
export async function pushRemoteData(prev, next, { replace = false } = {}) {
  if (!isFirebaseConfigured) return { ok: true, local: true }
  const app = getFirebaseApp()

  if (firebaseDbType === 'rtdb') {
    const { getDatabase, ref, set, update } = await import('firebase/database')
    const db = getDatabase(app)
    const rootRef = ref(db, ROOT_PATH)
    if (replace) {
      await set(rootRef, serialize(next))
    } else {
      const patch = diffPatch(prev, next)
      if (Object.keys(patch).length) await update(rootRef, patch)
    }
    return { ok: true }
  }

  const { getFirestore, doc, setDoc, updateDoc, deleteField } = await import('firebase/firestore')
  const db = getFirestore(app)
  const docRef = doc(db, ROOT_PATH, 'state')
  if (replace) {
    await setDoc(docRef, serialize(next))
    return { ok: true }
  }

  const patch = diffPatch(prev, next)
  if (!Object.keys(patch).length) return { ok: true }

  const fsPatch = {}
  for (const [key, val] of Object.entries(patch)) {
    const dotKey = key.replace(/\//g, '.')
    fsPatch[dotKey] = val === null ? deleteField() : val
  }
  try {
    await updateDoc(docRef, fsPatch)
  } catch {
    await setDoc(docRef, serialize(next))
  }
  return { ok: true }
}

export function exportCSV({ members, expenses }) {
  // Quote every cell and neutralise spreadsheet formulas typed into text fields.
  const cell = (v) => {
    let s = String(v ?? '')
    if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = `'${s}`
    return `"${s.replace(/"/g, '""')}"`
  }
  const rows = [
    ['PAYMENTS'], ['Member', 'Paid', 'Remaining', 'Status', 'Date', 'UPI ref / note'],
    ...members.map((m) => [m.name, m.paid, Math.max(0, PER_PERSON - m.paid), m.status, m.date, m.ref]),
    [], ['EXPENSES'], ['Date', 'Title', 'Category', 'Amount', 'Vendor', 'Notes'],
    ...expenses.map((e) => [e.date, e.title, e.category, e.amount, e.vendor, e.notes]),
  ]
  const blob = new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `OM-finance-${today()}.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
