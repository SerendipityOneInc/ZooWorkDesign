import { useId } from 'react'

// A family of offset curves traces the two lobes of the film's closing mark.
// The paths stay sharp at poster scale and carry no extra media requests.
export function Orbit() {
  const ink = useId()
  return <svg className="home-orbit" aria-hidden="true" viewBox="0 0 640 460" fill="none">
    <defs>
      <linearGradient id={ink} x1="0" x2="1" y1="0.65" y2="0.35">
        <stop stopColor="var(--orbit-warm)" />
        <stop offset=".48" stopColor="var(--orbit-mid)" />
        <stop offset="1" stopColor="var(--orbit-cool)" />
      </linearGradient>
    </defs>
    <g stroke={`url(#${ink})`} strokeWidth="1.5" strokeLinejoin="round">
      {Array.from({ length: 24 }, (_, i) => {
        const t = i / 23
        const left = 24 + 70 * t
        const right = 616 - 64 * t
        return <path key={i} d={`
          M ${212 + 32 * t} ${246 + 16 * t}
          L ${279 + 18 * t} ${215 + 10 * t}
          C ${176 + 48 * t} ${85 + 54 * t}, ${left} ${59 + 32 * t}, ${left} ${220 + 36 * t}
          C ${left} ${434 - 91 * t}, ${206 + 50 * t} ${398 - 105 * t}, 320 ${248 - 54 * t}
          S ${right} ${-25 + 90 * t}, ${right} ${201 + 56 * t}
          C ${right} ${467 - 68 * t}, ${454 - 50 * t} ${435 - 120 * t}, ${347 - 20 * t} ${256 - 25 * t}
          L ${412 - 18 * t} ${218 - 8 * t}
        `} />
      })}
    </g>
  </svg>
}

const symbols = {
  button: <><rect x="2" y="6" width="32" height="20" rx="5" fill="currentColor" stroke="none" /><path d="M25 17l3 13 3-5 6-2z" fill="currentColor" stroke="var(--home-paper)" /></>,
  form: <><rect x="2" y="6" width="36" height="20" rx="4" /><path d="M12 10v12M17 16h11" /></>,
  tabs: <><path d="M2 25h36M3 20h10M17 20h8M29 20h8" /><rect x="2" y="8" width="12" height="9" rx="2" fill="currentColor" stroke="none" /><path d="M18 13h6m6 0h6" /></>,
  table: <><rect x="4" y="4" width="32" height="24" rx="3" /><path d="M4 12h32M4 20h32M15 12v16" /><path d="M5 5h30v6H5z" stroke="none" fill="currentColor" /></>,
  dialog: <><rect x="4" y="4" width="32" height="24" rx="4" /><path d="M10 11h10m-10 5h16m-3 6h7" /></>,
  'chat-composer': <><rect x="2" y="4" width="36" height="24" rx="6" /><path d="M8 11h12M27 22l3-7 3 7-3-1z" /></>,
}

export function ComponentMark({ kind }: { kind: keyof typeof symbols }) {
  return <svg viewBox="0 0 40 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9"
    strokeLinecap="round" strokeLinejoin="round">{symbols[kind]}</svg>
}

export function ResourceMark({ kind }: { kind: 'catalog' | 'tokens' | 'kit' }) {
  return <svg className="resource-mark" viewBox="0 0 108 64" fill="none" aria-hidden="true">
    {kind === 'catalog' && <>
      <rect x="2" y="11" width="47" height="42" rx="9" fill="currentColor" />
      <circle cx="74" cy="32" r="23" fill="var(--mark-purple)" />
      <path d="M84 14v36l22-18z" fill="var(--mark-peach)" />
    </>}
    {kind === 'tokens' && <>
      <circle cx="27" cy="32" r="24" fill="var(--mark-peach)" />
      <circle cx="54" cy="32" r="24" fill="var(--mark-purple)" fillOpacity=".86" />
      <circle cx="81" cy="32" r="24" fill="currentColor" fillOpacity=".9" />
    </>}
    {kind === 'kit' && <>
      <path d="M8 49Q45-10 98 15" stroke="var(--mark-purple)" strokeWidth="3" />
      <path d="M8 49L30 13L98 15" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 3" />
      <circle cx="30" cy="13" r="7" fill="var(--mark-peach)" />
      <path d="M2 43h12v12H2zM92 9h12v12H92z" fill="var(--mark-purple)" />
      <path d="M51 25l9 35 8-12 15-4z" fill="currentColor" />
    </>}
  </svg>
}
