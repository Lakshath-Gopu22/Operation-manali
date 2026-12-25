import { useEffect, useState } from 'react'
import { Cloud, CloudOff, Download, RotateCcw, Save, Users } from 'lucide-react'
import { MEMBERS } from '../config/tripConfig'
import { firebaseProjectId, isFirebaseConfigured } from '../services/firebase'
import { exportCSV, seed } from '../services/storage'
import { Confirm, Field, SyncBadge } from './ui'

export default function Admin({ data, update, syncStatus }) {
  const [names, setNames] = useState(() => Object.fromEntries(data.members.map((m) => [m.id, m.name])))
  const [confirm, setConfirm] = useState(false)

  // Keep form synced when remote Firebase changes arrive.
  useEffect(() => {
    setNames(Object.fromEntries(data.members.map((m) => [m.id, m.name])))
  }, [data.members])

  const save = (e) => {
    e.preventDefault()
    update(
      (d) => ({ ...d, members: d.members.map((m) => ({ ...m, name: names[m.id]?.trim() || m.name })) }),
      'Member names saved',
    )
  }

  return (
    <div className="space-y-4">
      {/* Firebase Real-time Sync Panel */}
      <section className="card">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-bold">
            {syncStatus?.state === 'live' ? <Cloud size={18} className="text-paid" /> : <CloudOff size={18} className="text-warn" />}
            Firebase Real-time Sync
          </h3>
          <SyncBadge syncStatus={syncStatus} />
        </div>
        {isFirebaseConfigured ? (
          <div className="space-y-1 text-sm text-slate-300">
            <p>Project ID: <span className="font-semibold text-frost">{firebaseProjectId}</span></p>
            <p>Database: <span className="font-semibold text-frost">{syncStatus?.dbType === 'rtdb' ? 'Realtime Database' : 'Cloud Firestore'}</span></p>
            {syncStatus?.error && (
              <p className="mt-2 rounded-xl border border-due/35 bg-due/15 px-3 py-2 text-xs text-due">
                Error: {syncStatus.error}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-slate-300">
            Currently running in <span className="font-semibold text-warn">local browser mode</span>. To share live data across all 9 phones, copy <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-frost">.env.example</code> to <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-frost">.env.local</code> and add your Firebase Web App config keys, then restart the dev server.
          </p>
        )}
      </section>

      {/* Edit Member Names */}
      <form onSubmit={save} className="card">
        <h3 className="mb-1 flex items-center gap-2 text-base font-bold">
          <Users size={18} className="text-ice" />
          Edit member names
        </h3>
        <p className="mb-4 text-xs text-slate-300/80">Names update across Dashboard, GPay, Login, and every connected phone.</p>
        <div className="grid gap-x-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.members.map((m) => {
            const cfg = MEMBERS.find((c) => c.id === m.id)
            return (
              <Field key={m.id} label={cfg?.slot || m.id} hint={`@${m.id}`}>
                <input
                  className="input"
                  maxLength={24}
                  required
                  value={names[m.id] ?? m.name}
                  onChange={(e) => setNames({ ...names, [m.id]: e.target.value })}
                />
              </Field>
            )
          })}
        </div>
        <button className="btn mt-2 w-full sm:w-auto">
          <Save size={16} />Save names
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        <button className="btn w-full" onClick={() => exportCSV(data)}>
          <Download size={18} />Export finance CSV
        </button>
        <button className="btn-ghost w-full text-due" onClick={() => setConfirm(true)}>
          <RotateCcw size={18} />Reset demo data
        </button>
      </div>

      {confirm && (
        <Confirm
          title="Reset all data?"
          text="Every payment, expense, name, and checklist change will be replaced with the starting data (including in Firebase if connected)."
          action="Reset data"
          onClose={() => setConfirm(false)}
          onYes={() => {
            const fresh = seed()
            update(() => fresh, 'Data reset', { replace: true })
            setNames(Object.fromEntries(fresh.members.map((m) => [m.id, m.name])))
          }}
        />
      )}
    </div>
  )
}
