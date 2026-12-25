import { useState } from 'react'
import { Calendar, Pencil, Plus, Store, Trash2 } from 'lucide-react'
import { CATEGORIES } from '../config/tripConfig'
import { today, uid } from '../services/storage'
import { Bar, Confirm, Field, Sheet, inr } from './ui'

export default function Expenses({ data, isAdmin, update }) {
  const [filter, setFilter] = useState('All')
  const [edit, setEdit] = useState(null)
  const [remove, setRemove] = useState(null)
  const total = data.expenses.reduce((s, e) => s + e.amount, 0)
  const list = data.expenses.filter((e) => filter === 'All' || e.category === filter).sort((a, b) => b.date.localeCompare(a.date))
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value })
  const blank = () => ({ title: '', category: 'Food', amount: '', date: today(), vendor: '', notes: '' })

  const save = (e) => {
    e.preventDefault()
    if (!edit.title.trim()) return
    const item = { ...edit, title: edit.title.trim(), amount: Number(edit.amount), id: edit.id || uid() }
    update(
      (d) => ({ ...d, expenses: edit.id ? d.expenses.map((x) => (x.id === item.id ? item : x)) : [...d.expenses, item] }),
      edit.id ? 'Expense updated' : 'Expense added',
    )
    setEdit(null)
  }

  return (
    <div className="space-y-4 pb-16">
      <section className="card">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-frost/80">Total spent</p>
            <h2 className="mt-0.5 font-display text-3xl font-extrabold text-due">{inr(total)}</h2>
          </div>
          <span className="frost-chip">{data.expenses.length} entries</span>
        </div>
        {CATEGORIES.map((c) => {
          const sum = data.expenses.reduce((s, e) => s + (e.category === c ? e.amount : 0), 0)
          return sum > 0 && (
            <div key={c} className="mb-2.5 last:mb-0">
              <p className="mb-1 flex justify-between text-sm">
                <span className="text-slate-200">{c}</span>
                <span className="font-semibold text-snow">{inr(sum)}</span>
              </p>
              <Bar value={sum} max={total} color="bg-gradient-to-r from-rose-400 to-due" />
            </div>
          )
        })}
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {['All', ...CATEGORIES].map((c) => (
          <button key={c} onClick={() => setFilter(c)} className={`pill ${filter === c ? 'pill-on' : ''}`}>{c}</button>
        ))}
      </div>

      {!list.length && <p className="card text-slate-300">No expenses in this category yet.</p>}

      <div className="grid gap-3 md:grid-cols-2">
        {list.map((x) => (
          <article key={x.id} className="card hover:border-ice/30">
            <div className="flex items-start justify-between gap-3">
              <h3 className="min-w-0 break-words text-base font-bold">{x.title}</h3>
              <p className="shrink-0 font-display text-xl font-bold text-due">{inr(x.amount)}</p>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-300/85">
              <span className="rounded-full border border-ice/30 bg-ice/15 px-2.5 py-0.5 font-semibold text-frost">{x.category}</span>
              <span className="inline-flex items-center gap-1"><Calendar size={12} className="text-slate-400" />{x.date}</span>
              {x.vendor && <span className="inline-flex items-center gap-1"><Store size={12} className="text-slate-400" />{x.vendor}</span>}
            </div>
            {x.notes && <p className="mt-2.5 break-words rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-slate-300">{x.notes}</p>}
            {isAdmin && (
              <div className="mt-3 flex justify-end gap-2">
                <button className="btn-ghost !min-h-[38px] text-sm" onClick={() => setEdit({ ...x, amount: String(x.amount) })}>
                  <Pencil size={15} />Edit
                </button>
                <button className="btn-ghost !min-h-[38px] text-sm text-due" onClick={() => setRemove(x)}>
                  <Trash2 size={15} />Delete
                </button>
              </div>
            )}
          </article>
        ))}
      </div>

      {isAdmin && (
        <button
          className="btn fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-4 z-20 !rounded-full px-5 shadow-glow md:bottom-8 md:right-8"
          onClick={() => setEdit(blank())}
        >
          <Plus size={18} />Add expense
        </button>
      )}

      {edit && (
        <Sheet title={edit.id ? 'Edit expense' : 'Add expense'} onClose={() => setEdit(null)}>
          <form onSubmit={save}>
            <Field label="Title"><input className="input" required value={edit.title} onChange={set('title')} /></Field>
            <Field label="Amount (₹)"><input className="input" type="number" inputMode="decimal" min="1" step="0.01" required value={edit.amount} onChange={set('amount')} /></Field>
            <Field label="Category"><select className="input" value={edit.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Date"><input className="input" type="date" required value={edit.date} onChange={set('date')} /></Field>
            <Field label="Paid to / vendor"><input className="input" value={edit.vendor} onChange={set('vendor')} /></Field>
            <Field label="Notes / bill ref"><input className="input" value={edit.notes} onChange={set('notes')} /></Field>
            <button className="btn w-full">Save expense</button>
          </form>
        </Sheet>
      )}
      {remove && (
        <Confirm
          title="Delete expense?"
          text={`${remove.title}, ${inr(remove.amount)}`}
          action="Delete expense"
          onClose={() => setRemove(null)}
          onYes={() => update((d) => ({ ...d, expenses: d.expenses.filter((e) => e.id !== remove.id) }), 'Expense deleted')}
        />
      )}
    </div>
  )
}
