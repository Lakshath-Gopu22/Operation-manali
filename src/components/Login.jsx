import { useState } from 'react'
import { Eye, EyeOff, MountainSnow, ShieldCheck, Snowflake } from 'lucide-react'
import { MEMBERS, DEMO_LOGIN } from '../config/tripConfig'
import { Snowfall } from './ui'

export default function Login({ members, onLogin }) {
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  const findUser = (raw) => {
    const q = raw.trim().toLowerCase()
    if (!q) return null
    return MEMBERS.find((m) => {
      const display = members.find((dm) => dm.id === m.id)?.name || m.name
      return m.id === q || m.name.toLowerCase() === q || display.toLowerCase() === q || (q === 'admin' && m.isAdmin)
    })
  }

  const submit = (e) => {
    e.preventDefault()
    const user = findUser(id)
    if (user?.password === password) onLogin(user.id)
    else setError('Wrong username or password. Select your name and try again.')
  }

  const selected = findUser(id)

  return (
    <div className="relative flex min-h-dvh items-center justify-center p-4 py-8">
      <div className="manali-login-bg" aria-hidden="true" />
      <Snowfall />

      <main className="fade relative z-10 w-full max-w-md">
        {/* Branding Header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-frost backdrop-blur-md">
            <Snowflake size={13} className="text-ice" />
            Himalayan Expedition · 2,050m
          </div>
          <div className="flex items-center justify-center gap-2.5">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-ice via-sky-300 to-cyan-200 text-night shadow-glow">
              <MountainSnow size={26} />
            </span>
            <h1 className="text-left font-display text-4xl font-extrabold leading-none tracking-tight text-snow">
              Operation<br />
              <span className="bg-gradient-to-r from-snow via-frost to-ice bg-clip-text text-transparent">Manali</span>
            </h1>
          </div>
          <p className="mt-2.5 text-sm font-medium text-frost/80">February 15, 2027 · Solang · Kasol · Rohtang</p>
        </div>

        {/* Frosted Login Pass */}
        <form onSubmit={submit} className="card-strong">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-frost/80">Choose your name</p>
            <span className="text-xs text-slate-300/80">{members.length} travelers</span>
          </div>

          <div className="mb-4 grid grid-cols-3 gap-2">
            {members.map((m) => {
              const cfg = MEMBERS.find((c) => c.id === m.id)
              const active = selected?.id === m.id
              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => { setId(m.id); setError('') }}
                  className={`flex min-h-[42px] items-center justify-center gap-1 rounded-xl border px-2 text-xs font-semibold transition ${
                    active
                      ? 'border-ice/80 bg-ice/25 text-snow shadow-[0_0_18px_-5px_rgba(125,211,252,0.55)]'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:border-ice/40 hover:bg-white/10'
                  }`}
                >
                  {cfg?.isAdmin && <ShieldCheck size={12} className="shrink-0 text-warn" />}
                  <span className="truncate">{m.name}</span>
                </button>
              )
            })}
          </div>

          <div className="space-y-2.5">
            <input
              className="input"
              aria-label="Username"
              placeholder="Username (e.g. marudhu)"
              autoCapitalize="none"
              autoComplete="username"
              value={id}
              onChange={(e) => { setId(e.target.value); setError('') }}
            />
            <div className="flex gap-2">
              <input
                className="input"
                aria-label="Password"
                placeholder="Password"
                autoComplete="current-password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
              />
              <button
                type="button"
                className="btn-ghost shrink-0"
                onClick={() => setShow(!show)}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-3 rounded-xl border border-due/35 bg-due/15 px-3 py-2 text-xs font-medium text-due">
              {error}
            </p>
          )}

          <button className="btn mt-4 w-full">
            <MountainSnow size={18} />
            Enter Expedition
          </button>

          {DEMO_LOGIN && (
            <button
              type="button"
              className="btn-ghost mt-2 w-full text-sm"
              disabled={!selected}
              onClick={() => onLogin(selected.id)}
            >
              1-tap demo login
            </button>
          )}
        </form>

        <p className="mt-4 text-center text-xs text-slate-300/70">
          CBE → NDLS → Manali / Kasol → AGC → CBE
        </p>
      </main>
    </div>
  )
}
