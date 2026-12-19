import { useState, type ReactNode } from 'react'
import { Icon, type IconName } from './icons'

const NAV: [IconName, string][][] = [
  [['home', 'Home'], ['jobs', 'Jobs'], ['career', 'Career center'], ['toolkit', 'Jobs toolkit']],
  [['inbox', 'Inbox'], ['events', 'Events'], ['people', 'People'], ['employers', 'Employers'], ['feed', 'Feed']],
]

/** Handshake's frame, rebuilt so the tracker is seen in context. */
export function Shell({ children, onOutside, onReset }: { children: ReactNode; onOutside: () => void; onReset: () => void }) {
  const [open, setOpen] = useState(false)
  const leave = () => { setOpen(false); onOutside() }
  return (
    <div className="shell">
      <nav className={open ? 'side open' : 'side'} aria-label="Main">
        <svg className="logo" viewBox="0 0 28 28" role="img" aria-label="Handshake">
          <rect width="28" height="28" rx="6" fill="#D3FB52" />
          <path d="M11.500 6 8.500 22M20 6l-3 16M6.500 15.500l15-3" stroke="#121212" strokeWidth="3" fill="none" />
        </svg>
        {NAV.map((group, i) => (
          <ul key={i}>
            {group.map(([icon, label]) => (
              <li key={label}>
                <button className={label === 'Jobs' ? 'nav on' : 'nav'} aria-current={label === 'Jobs' ? 'page' : undefined}
                  onClick={label === 'Jobs' ? () => setOpen(false) : leave}>
                  <Icon name={icon} />{label}{label === 'Jobs toolkit' && <span className="beta">Beta</span>}
                </button>
              </li>
            ))}
          </ul>
        ))}
      </nav>
      <div className="page">
        <header className="top">
          <button className="icon-btn burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="menu" size={22} /></button>
          <h2>Jobs</h2>
          <button className="top-tab" onClick={leave}>Search</button>
          <button className="top-tab on" aria-current="page">Saved</button>
          <span className="grow" />
          <button className="icon-btn" aria-label="Notifications" onClick={leave}><Icon name="bell" size={22} /></button>
          <span className="avatar" title="Jordan Reyes, a made-up student">JR</span>
        </header>
        <main>{children}</main>
      </div>
      <div className="proto"><i />Prototype with made-up data<button onClick={onReset}>Reset</button></div>
    </div>
  )
}
