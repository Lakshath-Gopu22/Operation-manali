import { useState } from 'react'
import { Backpack, Check, Plus, Trash2 } from 'lucide-react'
import { CHECKLIST } from '../config/tripConfig'
import { uid } from '../services/storage'
import { Bar, Confirm } from './ui'

export default function Checklist({ data, me, isAdmin, update }) {
  const [label, setLabel] = useState('')
  const [cat, setCat] = useState(Object.keys(CHECKLIST)[0])
  const [remove, setRemove] = useState(null)
  const mine = data.checks?.[me.id] || {}
  const done = data.items.filter((i) => mine[i.id]).length
  const pct = data.items.length ? Math.round((done / data.items.length) * 100) : 0

  const toggle = (id) =>
    update(
      (d) => ({ ...d, checks: { ...d.checks, [me.id]: { ...d.checks?.[me.id], [id]: !mine[id] } } }),
      mine[id] ? 'Item unpacked' : 'Item packed',
    )

  const add = (e) => {
    e.preventDefault()
    if (!label.trim()) return
    const nextOrder = data.items.length ? Math.max(...data.items.map((i) => i.order ?? 0)) + 1 : 0
    update((d) => ({ ...d, items: [...d.items, { id: uid(), cat, label: label.trim(), order: nextOrder }] }), 'Item added for everyone')
    setLabel('')
  }

  return (
    <div className="space-y-4">
      <section className="card">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-paid/15 text-paid">
              <Backpack size={22} />
            </span>
            <div>
              <h3 className="text-lg font-bold">{done} of {data.items.length} packed</h3>
              <p className="text-xs text-slate-300/80">Your personal bag for sub-zero Manali nights</p>
            </div>
          </div>
          <span className="font-display text-2xl font-extrabold text-paid">{pct}%</span>
        </div>
        <Bar value={done} max={data.items.length} />
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        {Object.keys(CHECKLIST).map((group) => {
          const items = data.items.filter((i) => i.cat === group)
          const gDone = items.filter((i) => mine[i.id]).length
          return (
            <section key={group} className="card">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-base font-bold">{group}</h3>
                <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-frost/80">
                  {gDone}/{items.length}
                </span>
              </div>
              <div className="space-y-1">
                {items.map((i) => {
                  const checked = Boolean(mine[i.id])
                  return (
                    <div key={i.id} className="flex items-center gap-1 rounded-xl px-1 transition hover:bg-white/5">
                      <label className="flex min-h-[42px] flex-1 cursor-pointer items-center gap-3 py-1">
                        <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(i.id)} />
                        <span
                          className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${
                            checked ? 'border-paid bg-paid text-night' : 'border-white/25 bg-night/50'
                          }`}
                        >
                          {checked && <Check size={14} strokeWidth={3} />}
                        </span>
                        <span className={`text-sm ${checked ? 'text-slate-400 line-through' : 'text-slate-100'}`}>{i.label}</span>
                      </label>
                      {isAdmin && (
                        <button
                          className="btn-ghost !min-h-[36px] !min-w-[36px] !border-0 !bg-transparent !p-1.5 text-due/80 hover:!bg-due/15 hover:text-due"
                          aria-label={`Remove ${i.label}`}
                          onClick={() => setRemove(i)}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      {isAdmin && (
        <form onSubmit={add} className="card space-y-2.5">
          <h3 className="flex items-center gap-2 text-base font-bold"><Plus size={18} className="text-ice" />Add item for everyone</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className="input" aria-label="Item name" placeholder="e.g. Snow goggles" required value={label} onChange={(e) => setLabel(e.target.value)} />
            <select className="input" aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>
              {Object.keys(CHECKLIST).map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button className="btn w-full sm:w-auto">Add item</button>
        </form>
      )}

      {remove && (
        <Confirm
          title="Remove item?"
          text={`"${remove.label}" will be removed for all members.`}
          action="Remove item"
          onClose={() => setRemove(null)}
          onYes={() => update((d) => ({ ...d, items: d.items.filter((i) => i.id !== remove.id) }), 'Item removed')}
        />
      )}
    </div>
  )
}
