import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export const inr = (n) => `${n < 0 ? '−' : ''}₹${Math.abs(n).toLocaleString('en-IN')}`

const FLAKES = [
  { left: '4%', size: 3, dur: '13s', delay: '-2s', drift: '36px', op: 0.55 },
  { left: '11%', size: 4, dur: '17s', delay: '-9s', drift: '-28px', op: 0.7 },
  { left: '19%', size: 2.5, dur: '15s', delay: '-5s', drift: '42px', op: 0.45 },
  { left: '27%', size: 3.5, dur: '19s', delay: '-12s', drift: '-34px', op: 0.6 },
  { left: '35%', size: 2, dur: '14s', delay: '-7s', drift: '22px', op: 0.5 },
  { left: '44%', size: 4.5, dur: '21s', delay: '-3s', drift: '-40px', op: 0.65 },
  { left: '53%', size: 3, dur: '16s', delay: '-11s', drift: '30px', op: 0.5 },
  { left: '62%', size: 2.5, dur: '13.5s', delay: '-1s', drift: '-26px', op: 0.45 },
  { left: '71%', size: 4, dur: '18s', delay: '-14s', drift: '38px', op: 0.68 },
  { left: '79%', size: 3, dur: '15.5s', delay: '-6s', drift: '-30px', op: 0.52 },
  { left: '87%', size: 3.5, dur: '20s', delay: '-10s', drift: '24px', op: 0.6 },
  { left: '94%', size: 2, dur: '12.5s', delay: '-4s', drift: '-22px', op: 0.45 },
]

export function Snowfall() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={{
            left: f.left,
            width: `${f.size}px`,
            height: `${f.size}px`,
            animationDuration: f.dur,
            animationDelay: f.delay,
            '--flake-drift': f.drift,
            '--flake-opacity': f.op,
          }}
        />
      ))}
    </div>
  )
}

export function Bar({ value, max, color = 'bg-gradient-to-r from-paid to-teal-300' }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-white/10 shadow-inner"
    >
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

// Bottom sheet on phones, centred frosted glass dialog on larger screens.
// Rendered in a portal on document.body so it always sits cleanly above mobile nav & header.
export function Sheet({ title, onClose, children }) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return createPortal(
    <div
      className="fade fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="sheet flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-white/20 bg-glacier/95 backdrop-blur-2xl shadow-glass md:rounded-3xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-xl">{title}</h2>
          <button type="button" className="btn-ghost !min-h-[40px] !min-w-[40px]" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}

export const Field = ({ label, hint, children }) => (
  <label className="mb-3 block text-sm text-slate-300">
    <span className="mb-1 flex items-center justify-between gap-2">
      <span>{label}</span>
      {hint && <span className="text-xs text-ice/80">{hint}</span>}
    </span>
    {children}
  </label>
)

export function Confirm({ title, text, action, onYes, onClose }) {
  return (
    <Sheet title={title} onClose={onClose}>
      <p className="mb-4 text-slate-300">{text}</p>
      <button className="btn w-full !bg-gradient-to-r !from-rose-500 !to-due !text-white !shadow-none" onClick={() => { onYes(); onClose() }}>{action}</button>
    </Sheet>
  )
}

export function SyncBadge({ syncStatus }) {
  const { state, dbType } = syncStatus || {}
  if (state === 'live') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-paid/35 bg-paid/15 px-2.5 py-1 text-[11px] font-semibold text-paid backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-paid shadow-[0_0_8px_#34D399]" />
        Live · {dbType === 'rtdb' ? 'RTDB' : 'Cloud'}
      </span>
    )
  }
  if (state === 'connecting') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-ice/35 bg-ice/15 px-2.5 py-1 text-[11px] font-semibold text-frost backdrop-blur">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ice" />
        Syncing…
      </span>
    )
  }
  if (state === 'error') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-due/40 bg-due/15 px-2.5 py-1 text-[11px] font-semibold text-due backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-due" />
        Sync issue
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-warn/35 bg-warn/15 px-2.5 py-1 text-[11px] font-semibold text-warn backdrop-blur">
      <span className="h-1.5 w-1.5 rounded-full bg-warn" />
      Local mode
    </span>
  )
}
