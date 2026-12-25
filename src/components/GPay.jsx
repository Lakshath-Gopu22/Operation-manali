import { useState } from 'react'
import { BadgeCheck, Pencil, Search, ShieldCheck } from 'lucide-react'
import { MEMBERS, PER_PERSON } from '../config/tripConfig'
import { today } from '../services/storage'
import { Bar, Field, Sheet, inr } from './ui'

const BADGE = {
  verified: 'border border-paid/35 bg-paid/15 text-paid',
  pending: 'border border-warn/35 bg-warn/15 text-warn',
  unpaid: 'border border-due/35 bg-due/15 text-due',
}
const LABEL = { all: 'All', verified: 'Verified', pending: 'Pending', unpaid: 'Unpaid' }

export default function GPay({ data, me, isAdmin, update }) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [edit, setEdit] = useState(null)

  const patch = (id, changes, message) =>
    update((d) => ({ ...d, members: d.members.map((m) => (m.id === id ? { ...m, ...changes } : m)) }), message)

  const open = (m) => setEdit({ id: m.id, name: m.name, paid: String(m.paid || ''), ref: m.ref, date: m.date || today() })

  const save = (e) => {
    e.preventDefault()
    const paid = Number(edit.paid)
    const old = data.members.find((m) => m.id === edit.id)
    const changed = paid !== old.paid || edit.ref !== old.ref || edit.date !== old.date
    // Any payment change needs a fresh verification.
    const status = paid === 0 ? 'unpaid' : changed ? 'pending' : old.status
    patch(
      edit.id,
      { paid, ref: edit.ref.trim(), date: edit.date, status, name: isAdmin ? edit.name.trim() || old.name : old.name },
      'Payment saved',
    )
    setEdit(null)
  }

  const counts = {
    all: data.members.length,
    verified: data.members.filter((m) => m.status === 'verified').length,
    pending: data.members.filter((m) => m.status === 'pending').length,
    unpaid: data.members.filter((m) => m.status === 'unpaid').length,
  }

  const list = data.members.filter((m) => (filter === 'all' || m.status === filter) && m.name.toLowerCase().includes(query.toLowerCase()))
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value })
  const myDue = Math.max(0, PER_PERSON - me.paid)

  return (
    <div className="space-y-4">
      {/* Personal quick-action strip */}
      <section className="card flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-frost/80">Your GPay status · {me.name}</p>
          <p className="mt-1 font-display text-2xl font-bold text-snow">
            {inr(me.paid)} <span className="text-base font-medium text-slate-300/80">/ {inr(PER_PERSON)}</span>
          </p>
          <p className={`text-xs font-medium ${myDue === 0 ? 'text-paid' : 'text-warn'}`}>
            {myDue === 0 ? 'All settled for Manali!' : `${inr(myDue)} remaining`}
          </p>
        </div>
        <button className="btn w-full sm:w-auto" onClick={() => open(me)}>
          <Pencil size={16} />Update my GPay
        </button>
      </section>

      {/* Search + filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-10"
            placeholder="Search member name…"
            aria-label="Search name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {['all', 'verified', 'pending', 'unpaid'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`pill ${filter === f ? 'pill-on' : ''}`}>
              {LABEL[f]} <span className="ml-1 opacity-70">{counts[f]}</span>
            </button>
          ))}
        </div>
      </div>

      {!list.length && <p className="card text-slate-300">No members match. Try another filter.</p>}

      <div className="grid gap-3 lg:grid-cols-2">
        {list.map((m) => {
          const cfg = MEMBERS.find((c) => c.id === m.id)
          return (
            <article key={m.id} className="card hover:border-ice/30">
              <div className="mb-3 flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-ice/30 bg-gradient-to-br from-ice/25 to-sky-400/15 font-display text-lg font-bold text-frost">
                  {m.name[0]?.toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="flex items-center gap-1.5 truncate text-base font-bold">
                    <span className="truncate">{m.name}</span>
                    {cfg?.isAdmin && <ShieldCheck size={14} className="shrink-0 text-warn" />}
                    {m.id === me.id && <span className="text-xs font-medium text-frost/80">(you)</span>}
                  </h3>
                  <p className="text-[11px] text-slate-400">{cfg?.slot || m.id}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${BADGE[m.status]}`}>{LABEL[m.status]}</span>
              </div>

              <p className="mb-2 flex justify-between text-sm">
                <span className="font-semibold text-snow">Paid {inr(m.paid)}</span>
                <span className="text-slate-300/80">Left {inr(Math.max(0, PER_PERSON - m.paid))}</span>
              </p>
              <Bar value={m.paid} max={PER_PERSON} />

              {(m.date || m.ref) && (
                <p className="mt-2.5 break-words rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-slate-300/85">
                  {m.date}{m.date && m.ref ? ' · ' : ''}{m.ref}
                </p>
              )}

              {isAdmin && (
                <div className="mt-3 flex gap-2">
                  <button
                    className="btn-ghost flex-1 text-sm"
                    disabled={!m.paid}
                    onClick={() => patch(m.id, { status: m.status === 'verified' ? 'pending' : 'verified' }, m.status === 'verified' ? 'Verification removed' : 'Payment verified')}
                  >
                    <BadgeCheck size={16} />{m.status === 'verified' ? 'Unverify' : 'Verify payment'}
                  </button>
                  <button className="btn-ghost" onClick={() => open(m)} aria-label={`Edit ${m.name}`}>
                    <Pencil size={16} />
                  </button>
                </div>
              )}
            </article>
          )
        })}
      </div>

      {edit && (
        <Sheet title={edit.id === me.id ? 'My GPay' : `Edit ${edit.name}`} onClose={() => setEdit(null)}>
          <form onSubmit={save}>
            {isAdmin && (
              <Field label="Display name">
                <input className="input" required maxLength={24} value={edit.name} onChange={set('name')} />
              </Field>
            )}
            <Field label={`Total paid so far (₹, up to ${PER_PERSON})`}>
              <input className="input" type="number" inputMode="numeric" min="0" max={PER_PERSON} step="1" required value={edit.paid} onChange={set('paid')} />
            </Field>
            <Field label="Date paid">
              <input className="input" type="date" required value={edit.date} onChange={set('date')} />
            </Field>
            <Field label="UPI ref or note (optional)">
              <input className="input" maxLength={80} placeholder="e.g. UPI ref 4123..." value={edit.ref} onChange={set('ref')} />
            </Field>
            <button className="btn w-full">Save payment</button>
          </form>
        </Sheet>
      )}
    </div>
  )
}
