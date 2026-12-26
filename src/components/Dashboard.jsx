import { Compass, IndianRupee, MapPin, MountainSnow, ReceiptText, Snowflake, Users, Wallet } from 'lucide-react'
import { COSTS, PER_PERSON, GROUP_TARGET, ROUTE, TRIP_DATE } from '../config/tripConfig'
import { Bar, inr } from './ui'

const DOT_COLOR = {
  verified: 'border-paid bg-paid/20 text-paid',
  pending: 'border-warn bg-warn/20 text-warn',
  unpaid: 'border-due/70 bg-due/15 text-due',
}

export default function Dashboard({ data, me }) {
  const collected = data.members.reduce((s, m) => s + m.paid, 0)
  const verified = data.members.reduce((s, m) => s + (m.status === 'verified' ? m.paid : 0), 0)
  const spent = data.expenses.reduce((s, e) => s + e.amount, 0)
  const pct = Math.min(100, Math.round((collected / GROUP_TARGET) * 100))
  const verifiedCount = data.members.filter((m) => m.status === 'verified').length

  const daysLeft = Math.max(0, Math.ceil((new Date(`${TRIP_DATE}T00:00:00`) - new Date()) / 86400000))

  const tiles = [
    { label: 'Total collected', value: collected, color: 'text-paid', icon: IndianRupee, chip: 'bg-paid/15 text-paid' },
    { label: 'Spent by admin', value: spent, color: 'text-due', icon: ReceiptText, chip: 'bg-due/15 text-due' },
    { label: 'Cash in hand', value: collected - spent, color: collected < spent ? 'text-due' : 'text-frost', icon: Wallet, chip: 'bg-ice/15 text-ice' },
    { label: 'Your balance due', value: Math.max(0, PER_PERSON - me.paid), color: me.paid >= PER_PERSON ? 'text-paid' : 'text-warn', icon: MountainSnow, chip: me.paid >= PER_PERSON ? 'bg-paid/15 text-paid' : 'bg-warn/15 text-warn' },
  ]

  return (
    <div className="space-y-4">
      {/* Cinematic Manali Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/20 shadow-glass">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('/manali-hero.jpg')` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-night/90 via-night/70 to-night/45"
          aria-hidden="true"
        />
        <div className="relative p-5 md:p-7">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="frost-chip"><Snowflake size={12} className="text-ice" />Manali Winter ’27</span>
            <span className="frost-chip"><MapPin size={12} className="text-warn" />2,050m · Himachal</span>
            <span className="frost-chip"><Users size={12} className="text-paid" />{data.members.length} Travelers</span>
            {daysLeft > 0 && (
              <span className="ml-auto rounded-full border border-warn/40 bg-warn/20 px-3 py-1 text-xs font-bold text-warn backdrop-blur-md">
                Feb 15 · {daysLeft} days to go
              </span>
            )}
          </div>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-frost/80">Group Trip Fund</p>
              <h2 className="mt-1 font-display text-4xl font-extrabold text-snow md:text-5xl">{inr(collected)}</h2>
              <p className="mt-1 text-sm text-slate-200/90">
                collected of <span className="font-semibold text-snow">{inr(GROUP_TARGET)}</span>
              </p>
              <p className="mt-1 text-sm font-medium text-paid">
                {inr(verified)} verified · {verifiedCount}/{data.members.length} members
              </p>
            </div>

            {/* Conic Frost Progress Ring */}
            <div
              className="grid h-28 w-28 shrink-0 place-items-center rounded-full p-2 shadow-glow"
              style={{ background: `conic-gradient(#34D399 ${pct}%, rgba(255,255,255,0.16) 0)` }}
            >
              <div className="grid h-full w-full place-items-center rounded-full bg-night/85 backdrop-blur-md">
                <div className="text-center leading-none">
                  <span className="font-display text-2xl font-extrabold text-snow">{pct}%</span>
                  <span className="mt-1 block text-[10px] font-medium uppercase tracking-wider text-frost/75">Funded</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <Bar value={collected} max={GROUP_TARGET} />
          </div>
        </div>
      </section>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(({ label, value, color, icon: Icon, chip }) => (
          <div key={label} className="card group hover:border-ice/35">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-300/85">{label}</p>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${chip}`}>
                <Icon size={14} />
              </span>
            </div>
            <p className={`mt-2 font-display text-2xl font-bold ${color}`}>{inr(value)}</p>
          </div>
        ))}
      </div>

      {/* Crew Status Overview */}
      <section className="card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold">Crew payment pulse</h3>
          <div className="flex items-center gap-3 text-[11px] text-slate-300/80">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-paid" />Verified</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-warn" />Pending</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-due" />Unpaid</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
          {data.members.map((m) => (
            <div key={m.id} className="flex flex-col items-center rounded-xl border border-white/10 bg-white/5 px-1.5 py-2.5 text-center">
              <span className={`grid h-9 w-9 place-items-center rounded-full border-2 font-display text-sm font-bold ${DOT_COLOR[m.status] || DOT_COLOR.unpaid}`}>
                {m.name[0]?.toUpperCase()}
              </span>
              <span className="mt-1.5 w-full truncate text-[11px] font-semibold text-snow">{m.name}</span>
              <span className="text-[10px] text-slate-300/80">{inr(m.paid)}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Cost per person */}
        <section className="card">
          <h3 className="mb-3 flex items-center justify-between text-base font-bold">
            <span>Cost per person</span>
            <span className="text-ice">{inr(PER_PERSON)}</span>
          </h3>
          {COSTS.map((c) => (
            <div key={c.label} className="mb-3 last:mb-0">
              <p className="mb-1 flex justify-between text-sm">
                <span className="text-slate-200">{c.label}</span>
                <span className="font-semibold text-snow">{inr(c.amount)}</span>
              </p>
              <Bar value={c.amount} max={PER_PERSON} color="bg-gradient-to-r from-ice to-sky-300" />
            </div>
          ))}
        </section>

        {/* Expedition Route */}
        <section className="card flex flex-col justify-between">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
              <Compass size={18} className="text-ice" />
              Expedition route
            </h3>
            <ol className="flex flex-wrap items-center gap-2 text-sm">
              {ROUTE.map((stop, i) => {
                const highlight = stop.toLowerCase().includes('manali')
                return (
                  <li key={i} className="flex items-center gap-2">
                    {i > 0 && <span className="text-ice/60">→</span>}
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                        highlight
                          ? 'border-warn/50 bg-warn/20 text-warn shadow-[0_0_16px_-6px_rgba(251,191,36,0.5)]'
                          : 'border-ice/35 bg-ice/15 text-frost'
                      }`}
                    >
                      {highlight && <MountainSnow size={13} />}
                      {stop}
                    </span>
                  </li>
                )
              })}
            </ol>
          </div>
          <p className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
            Pack thermals, snow-grip shoes & power banks. All payments, expenses, and packing items sync across the whole crew once Firebase is connected.
          </p>
        </section>
      </div>
    </div>
  )
}
