import { useEffect, useRef, useState } from 'react'
import { LayoutDashboard, ListChecks, LogOut, MountainSnow, ReceiptText, Settings, ShieldCheck, Wallet } from 'lucide-react'
import { MEMBERS } from './config/tripConfig'
import { loadData, loadSession, pushRemoteData, saveData, saveSession, subscribeRemoteData } from './services/storage'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import GPay from './components/GPay'
import Expenses from './components/Expenses'
import Checklist from './components/Checklist'
import Admin from './components/Admin'
import { Snowfall, SyncBadge } from './components/ui'

const TABS = [
  ['Dashboard', LayoutDashboard, Dashboard],
  ['GPay', Wallet, GPay],
  ['Expenses', ReceiptText, Expenses],
  ['Checklist', ListChecks, Checklist],
  ['Admin', Settings, Admin],
]

export default function App() {
  const [data, setData] = useState(loadData)
  const [userId, setUserId] = useState(loadSession)
  const [tab, setTab] = useState('Dashboard')
  const [toast, setToast] = useState('')
  const [syncStatus, setSyncStatus] = useState({ mode: 'local', state: 'connecting', dbType: null })
  const dataRef = useRef(data)
  const timer = useRef()

  const notify = (message) => {
    clearTimeout(timer.current)
    setToast(message)
    timer.current = setTimeout(() => setToast(''), 2800)
  }

  // Keep latest state in ref and subscribe to live Firebase updates.
  useEffect(() => {
    dataRef.current = data
  }, [data])

  useEffect(() => {
    const unsub = subscribeRemoteData(
      (remote) => {
        dataRef.current = remote
        setData(remote)
        saveData(remote)
      },
      (status) => setSyncStatus(status),
    )
    return unsub
  }, [])

  const update = (change, message, options = {}) => {
    const prev = dataRef.current
    const next = typeof change === 'function' ? change(prev) : change
    dataRef.current = next
    setData(next)

    const savedLocally = saveData(next)
    if (!savedLocally) notify('Could not save on this device. Check browser storage.')
    else if (message) notify(message)

    pushRemoteData(prev, next, options).catch((err) => {
      setSyncStatus((s) => ({ ...s, state: 'error', error: err.message }))
      notify('Saved locally, but cloud sync failed. Check Firebase rules.')
    })
  }

  const login = (id) => {
    saveSession(id)
    setUserId(id)
    setTab('Dashboard')
  }

  const me = data.members.find((m) => m.id === userId)
  if (!me) return <Login members={data.members} onLogin={login} />

  const memberCfg = MEMBERS.find((m) => m.id === me.id)
  const isAdmin = Boolean(memberCfg?.isAdmin)
  const tabs = TABS.filter(([name]) => isAdmin || name !== 'Admin')
  const activeTab = tabs.find(([name]) => name === tab) || tabs[0]
  const Page = activeTab[2]

  return (
    <div className="relative min-h-dvh md:pl-64">
      <div className="manali-backdrop" aria-hidden="true" />
      <Snowfall />

      {/* Mobile / Top Glass Header */}
      <header className="sticky top-0 z-30 flex items-center gap-2.5 border-b border-white/10 bg-night/55 px-4 py-2.5 pt-[calc(.6rem+env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="flex items-center gap-2 md:hidden">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-ice to-sky-400 text-night shadow-glow">
            <MountainSnow size={18} />
          </span>
          <div className="leading-tight">
            <p className="font-display text-sm font-bold text-snow">OM</p>
            <p className="text-[10px] text-frost/80">Manali ’27</p>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <span className="font-display text-lg font-bold text-snow">{activeTab[0]}</span>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs text-frost/80">Operation Manali</span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:block">
            <SyncBadge syncStatus={syncStatus} />
          </div>
          <span className={`inline-flex max-w-[140px] items-center gap-1.5 truncate rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur sm:max-w-[200px] ${isAdmin ? 'border-warn/40 bg-warn/15 text-warn' : 'border-paid/40 bg-paid/15 text-paid'}`}>
            {isAdmin && <ShieldCheck size={13} className="shrink-0" />}
            <span className="truncate">{me.name}</span>
          </span>
          <button className="btn-ghost !min-h-[38px] !min-w-[38px] !px-2.5" aria-label="Log out" onClick={() => login(null)}>
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main key={activeTab[0]} className="fade relative mx-auto max-w-5xl p-4 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:p-6 md:pb-12">
        <div className="mb-4 flex items-center justify-between gap-2 md:hidden">
          <h1 className="text-2xl font-bold">{activeTab[0]}</h1>
          <SyncBadge syncStatus={syncStatus} />
        </div>
        <Page data={data} me={me} isAdmin={isAdmin} update={update} syncStatus={syncStatus} />
      </main>

      {/* Navigation: floating bottom dock on mobile, frosted alpine sidebar on desktop */}
      <nav className="fixed inset-x-2 bottom-2 z-30 flex rounded-2xl border border-white/15 bg-glacier/85 p-1.5 pb-[calc(.375rem+env(safe-area-inset-bottom))] backdrop-blur-2xl shadow-glass md:inset-y-0 md:right-auto md:w-64 md:flex-col md:gap-1.5 md:rounded-none md:border-y-0 md:border-l-0 md:border-r md:border-white/10 md:bg-night/65 md:p-5">
        <div className="mb-5 hidden md:block">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-ice via-sky-300 to-cyan-200 text-night shadow-glow">
              <MountainSnow size={22} />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight text-snow">Operation Manali</p>
              <p className="text-[11px] font-medium text-frost/75">2,050m · Feb 15, 2027</p>
            </div>
          </div>
        </div>

        <div className="flex w-full md:flex-col md:gap-1.5">
          {tabs.map(([name, Icon]) => {
            const active = activeTab[0] === name
            return (
              <button
                key={name}
                onClick={() => { setTab(name); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[50px] flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold md:min-h-[46px] md:flex-none md:flex-row md:justify-start md:gap-3 md:px-3.5 md:text-sm ${
                  active
                    ? 'border border-ice/40 bg-ice/20 text-frost shadow-[0_0_20px_-6px_rgba(125,211,252,0.45)]'
                    : 'border border-transparent text-slate-300/80 hover:bg-white/10 hover:text-snow'
                }`}
              >
                <Icon size={19} />
                <span>{name}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-auto hidden space-y-3 md:block">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Sync status</p>
            <SyncBadge syncStatus={syncStatus} />
            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              {syncStatus.state === 'live'
                ? 'Updates appear instantly across all 9 phones.'
                : syncStatus.state === 'error'
                  ? 'Check Firebase rules or network.'
                  : 'Add Firebase keys in .env.local to sync live.'}
            </p>
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-ice/30 to-paid/30 font-display text-sm font-bold text-snow">
              {me.name[0]?.toUpperCase()}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold text-snow">{me.name}</p>
              <p className="text-[11px] text-frost/70">{isAdmin ? 'Admin · Treasurer' : 'Traveler'}</p>
            </div>
          </div>
        </div>
      </nav>

      {toast && (
        <div
          role="status"
          className="fade fixed left-1/2 top-16 z-[70] w-max max-w-[90vw] -translate-x-1/2 rounded-2xl border border-ice/40 bg-glacier/95 px-4 py-3 text-sm font-medium text-snow backdrop-blur-xl shadow-glass"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
