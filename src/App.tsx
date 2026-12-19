import { useEffect, useState } from 'react'
import { receiptFor } from './data'
import { Icon } from './icons'
import { ConnectDialog, InboxDialog } from './Inbox'
import { JobPanel, StageBar } from './JobPanel'
import { dueText, EVENT_LABEL, proofText, shortDate, STATUS_LABEL, statusText } from './labels'
import { Modal } from './Modal'
import { Shell } from './Shell'
import { useTracker } from './store'
import { daysUntil, readInbox, STAGES, trackJobs } from './tracker'
import type { EventKind, Status, TrackedJob } from './types'

const TABS = ['all', 'saved', 'started', 'applied', 'interviewing', 'offer', 'hired', 'declined'] as const
type Tab = (typeof TABS)[number]
type SortKey = 'updated' | 'deadline' | 'status'
type Open = { kind: 'connect' } | { kind: 'inbox' } | { kind: 'job'; id: string } | { kind: 'site'; id: string } | null

const ORDER: Status[] = ['offer', 'interviewing', 'applied', 'started', 'saved', 'hired', 'closed', 'declined']
const rank = (j: TrackedJob) => ORDER.indexOf(j.status) * 10 - (j.stage ? STAGES.indexOf(j.stage) : 0)
const inTab = (job: TrackedJob, tab: Tab) => tab === 'all' || job.status === tab || (tab === 'started' && job.status === 'closed')
const SHOWN = 3

// ?view=loading, ?view=error and ?view=empty show states that are hard to reach by hand.
const view = new URLSearchParams(location.search).get('view')

export function App() {
  const { state, toast, say, change, undo, reset } = useTracker()
  const [phase, setPhase] = useState<'loading' | 'error' | 'ready'>('loading')
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; up: boolean }>({ key: 'updated', up: false })
  const [open, setOpen] = useState<Open>(null)

  useEffect(() => {
    if (phase !== 'loading' || view === 'loading') return
    const timer = setTimeout(() => setPhase(view === 'error' ? 'error' : 'ready'), 450)
    return () => clearTimeout(timer)
  }, [phase])

  const jobs = view === 'empty' ? [] : trackJobs(state)
  const inbox = state.connected ? readInbox(state) : []
  const questions = view === 'empty' ? [] : inbox.filter((r) => r.needsAnswer)
  // Jobs named in an open question wait for that answer, so nothing is asked twice.
  const asked = new Set(questions.flatMap((q) => q.reading.jobIds))
  const unsent = jobs.filter((j) => j.status === 'started' && !asked.has(j.id)).sort((a, b) => a.deadline.localeCompare(b.deadline))
  const selected = open && 'id' in open ? jobs.find((j) => j.id === open.id) : undefined

  const rows = jobs
    .filter((j) => inTab(j, tab) && `${j.company} ${j.role}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => {
      const by = sort.key === 'updated' ? a.latest.at.localeCompare(b.latest.at)
        : sort.key === 'deadline' ? a.deadline.localeCompare(b.deadline) : rank(a) - rank(b)
      return sort.up ? by : -by
    })

  const withEvent = (id: string, kind: EventKind, source: 'student' | 'handshake' = 'student') =>
    state.jobs.map((j) => (j.id === id ? { ...j, events: [...j.events, { kind, source, at: new Date().toISOString() }] } : j))
  const report = (job: TrackedJob, kind: EventKind, text: string) => change({ jobs: withEvent(job.id, kind) }, text)

  const goToSite = (job: TrackedJob) => {
    if (job.status === 'saved') change({ jobs: withEvent(job.id, 'left_for_site', 'handshake') }, `${job.company} moved to Started`)
    setOpen({ kind: 'site', id: job.id })
  }
  const submitOnSite = (job: TrackedJob) => {
    setOpen(null)
    if (state.connected) change({ emails: [...state.emails, receiptFor(job)] }, `${job.company} emailed a confirmation. Moved to Applied.`)
    else say(`Did your ${job.company} application go through? Confirm it in the tracker.`)
  }
  const sortBy = (key: SortKey) => setSort({ key, up: sort.key === key ? !sort.up : key !== 'updated' })

  const header = (key: SortKey, label: string) => (
    <th aria-sort={sort.key === key ? (sort.up ? 'ascending' : 'descending') : 'none'}>
      <button className={sort.key === key ? 'sort on' : 'sort'} onClick={() => sortBy(key)}>{label}<Icon name="sort" size={15} /></button>
    </th>
  )
  const note = toast && (
    <div className="toast" role="status">{toast.text}{toast.undo && <button onClick={undo}>Undo</button>}</div>
  )

  return (
    <Shell onOutside={() => say('Only the tracker works in this prototype')} onReset={() => { reset(); setOpen(null); setTab('all'); setQuery('') }}>
      <h1>Tracker</h1>
      {phase === 'loading' && <div className="skeleton" role="status" aria-label="Loading your tracker">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>}
      {phase === 'error' && (
        <div className="blank"><h3>We couldn’t load your tracker</h3><p>Your jobs are safe. Try loading them again.</p><button className="btn dark" onClick={() => setPhase('ready')}>Try again</button></div>
      )}
      {phase === 'ready' && jobs.length === 0 && (
        <div className="blank"><h3>No jobs yet</h3><p>Save a job or start an application and it will show up here.</p><button className="btn dark" onClick={() => say('Only the tracker works in this prototype')}>Search jobs</button></div>
      )}
      {phase === 'ready' && jobs.length > 0 && <>
        <p className="total"><b>{jobs.length}</b> total</p>

        {state.connected ? (
          <div className="mailbar"><Icon name="mail" /><span><b>Email connected.</b> Read {inbox.length} emails and used {inbox.filter((r) => r.jobId).length} to update your jobs.</span>
            <button className="link" onClick={() => setOpen({ kind: 'inbox' })}>See what it read</button></div>
        ) : (
          <div className="connect"><Icon name="mail" size={24} /><div><h3>Let employer emails update your tracker</h3>
            <p>Confirmations, interview rounds and offers fill in on their own.</p></div>
            <button className="btn dark" onClick={() => setOpen({ kind: 'connect' })}>Connect email</button></div>
        )}

        {(questions.length > 0 || unsent.length > 0) && (
          <section className="check" aria-labelledby="check-title">
            <h3 id="check-title">Check these first</h3>
            {questions.map(({ email, reading }) => (
              <article key={email.id}>
                <div className="what"><b>Which job is this {email.from} email about?</b><span>“{email.subject}” looks like {EVENT_LABEL[reading.kind!]}</span></div>
                <div className="actions">
                  {reading.jobIds.map((id) => {
                    const job = jobs.find((j) => j.id === id)!
                    return <button key={id} className="btn" onClick={() => change({ decisions: { ...state.decisions, [email.id]: id } }, `${job.role} moved to ${EVENT_LABEL[reading.kind!]}`)}>{job.role}</button>
                  })}
                  <button className="link" onClick={() => change({ decisions: { ...state.decisions, [email.id]: 'ignored' } }, 'Email ignored')}>Neither</button>
                </div>
              </article>
            ))}
            {unsent.slice(0, SHOWN).map((job) => {
              const days = daysUntil(job.deadline)
              const unfinished = job.latest.kind === 'incomplete'
              return (
                <article key={job.id}>
                  <div className="what"><b>{unfinished ? 'Finish your application to' : 'Did you apply to'} {job.company}{unfinished ? '' : '?'}</b>
                    <span>{job.role} · <em className={days <= 3 ? 'due soon' : 'due'}>{dueText(days)}</em>
                      {unfinished ? (job.latest.source === 'email' ? ' · They emailed to say it’s incomplete' : ' · You said it isn’t finished') : state.connected ? ' · No confirmation email found' : ' · You opened their site'}</span></div>
                  <div className="actions">
                    <button className="btn" onClick={() => report(job, 'applied', `${job.company} moved to Applied`)}>Yes, I applied</button>
                    {!unfinished && <button className="btn" onClick={() => report(job, 'incomplete', `${job.company} stays in Started`)}>Not yet</button>}
                    <button className="btn dark" onClick={() => goToSite(job)}>Continue <Icon name="out" size={16} /></button>
                  </div>
                </article>
              )
            })}
            {unsent.length > SHOWN && <button className="link more" onClick={() => setTab('started')}>See all started applications</button>}
          </section>
        )}

        <label className="search"><input type="search" placeholder="Search" aria-label="Search your tracker" value={query} onChange={(e) => setQuery(e.target.value)} /><Icon name="search" size={22} /></label>
        <div className="tabs" role="group" aria-label="Filter by status">
          {TABS.map((t) => <button key={t} aria-pressed={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t === 'all' ? 'All' : STATUS_LABEL[t]}</button>)}
        </div>

        {rows.length === 0 ? (
          <div className="blank"><h3>Nothing here</h3><p>{query ? `No jobs match “${query}”.` : `You have no jobs in ${tab === 'all' ? 'your tracker' : STATUS_LABEL[tab]}.`}</p>
            <button className="btn" onClick={() => { setTab('all'); setQuery('') }}>Show all jobs</button></div>
        ) : (
          <table>
            <thead><tr><th>Company</th><th>Role</th>{header('updated', 'Date updated')}{header('deadline', 'Deadline')}{header('status', 'Status')}<th>How we know</th></tr></thead>
            <tbody>
              {rows.map((job) => {
                const days = daysUntil(job.deadline)
                const open = job.status === 'started' || job.status === 'saved'
                return (
                  <tr key={job.id}>
                    <td className="c-co"><span className="mark" style={{ background: job.color }} aria-hidden="true">{job.company[0]}</span><b>{job.company}</b></td>
                    <td className="c-role"><button onClick={() => setOpen({ kind: 'job', id: job.id })} aria-label={`${job.role} at ${job.company}, open details`}>{job.role}</button></td>
                    <td className="c-up">{shortDate(job.latest.at)}</td>
                    <td className="c-due">{open ? <span className={days <= 3 ? 'due soon' : 'due'}>{dueText(days)}</span> : <span className="mute">{shortDate(job.deadline)}</span>}</td>
                    <td className="c-st"><span className={`chip ${job.status}`}>{statusText(job)}</span><StageBar job={job} /></td>
                    <td className="c-how"><span className={proofText(job) === 'Not confirmed' ? 'mute dashed' : 'mute'}>{proofText(job)}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </>}

      {open?.kind === 'connect' && <ConnectDialog onClose={() => setOpen(null)} onConnect={() => {
        setOpen(null)
        change({ connected: true }, 'Email connected. Your tracker is up to date.')
      }} />}
      {open?.kind === 'inbox' && <InboxDialog inbox={inbox} jobs={state.jobs} onClose={() => setOpen(null)}
        onAdd={(email) => change({ emails: [...state.emails, email] }, 'Email read')}
        onDisconnect={() => { setOpen(null); change({ connected: false }, 'Email disconnected. Its updates were removed.') }} />}
      {open?.kind === 'job' && selected && <JobPanel key={selected.id} job={selected} inbox={inbox} onClose={() => setOpen(null)}
        onApplied={() => { setOpen(null); report(selected, 'applied', `${selected.company} moved to Applied`) }}
        onAccept={() => { setOpen(null); report(selected, 'hired', `Congratulations! ${selected.company} moved to Hired`) }}
        onWrong={(id) => { setOpen(null); change({ decisions: { ...state.decisions, [id]: 'ignored' } }, 'Update removed') }}
        onContinue={() => goToSite(selected)} />}
      {open?.kind === 'site' && selected && (
        <Modal title={`${selected.company} careers site`} onClose={() => setOpen(null)}>
          <p>This stands in for the employer’s own application page. Handshake can’t see what happens here.</p>
          <p className="note">{state.connected ? 'If you submit, the employer sends a confirmation email and the tracker reads it.' : 'Email isn’t connected, so the tracker will have to ask you what happened.'}</p>
          <div className="actions"><button className="btn dark" onClick={() => submitOnSite(selected)}>Submit application</button>
            <button className="btn" onClick={() => setOpen(null)}>Leave without finishing</button></div>
        </Modal>
      )}
      {note}
    </Shell>
  )
}
