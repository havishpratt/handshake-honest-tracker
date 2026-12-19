import { useState } from 'react'
import { EVENT_LABEL, longDate } from './labels'
import { Modal } from './Modal'
import type { ReadEmail } from './tracker'
import type { Email, Job } from './types'

function Verdict({ read, jobs }: { read: ReadEmail; jobs: Job[] }) {
  const { reading, jobId, needsAnswer } = read
  const job = jobs.find((j) => j.id === jobId)
  if (needsAnswer) return <p className="verdict ask">Needs your answer: found “{reading.evidence}”</p>
  if (!job) return <p className="verdict">{reading.jobIds.length ? 'No change made' : 'Ignored: not from an employer in your tracker'}</p>
  return <p className="verdict ok">{job.company}: {EVENT_LABEL[reading.kind!]}, from “{reading.evidence}”</p>
}

export function ConnectDialog({ onConnect, onClose }: { onConnect: () => void; onClose: () => void }) {
  return (
    <Modal title="Connect your email" onClose={onClose}>
      <p>The tracker looks for messages from employers you saved or applied to, and updates each job from what they say.</p>
      <ul className="plain">
        <li>It ignores email from anyone else.</li>
        <li>It shows the exact words behind every update.</li>
        <li>It asks when it isn’t sure.</li>
        <li>Disconnecting removes every update it made.</li>
      </ul>
      <p className="note">This prototype uses a made-up inbox. It never asks for or reads your real email.</p>
      <div className="actions"><button className="btn dark" onClick={onConnect}>Connect demo inbox</button><button className="btn" onClick={onClose}>Not now</button></div>
    </Modal>
  )
}

export function InboxDialog({ inbox, jobs, onAdd, onDisconnect, onClose }: {
  inbox: ReadEmail[]; jobs: Job[]; onAdd: (email: Email) => void; onDisconnect: () => void; onClose: () => void
}) {
  const [from, setFrom] = useState('Cinder Robotics Recruiting')
  const [subject, setSubject] = useState('Next steps')
  const [body, setBody] = useState('Hi Jordan, the team would like to invite you to a virtual onsite.')
  const newest = [...inbox].sort((a, b) => b.email.at.localeCompare(a.email.at))
  return (
    <Modal title="What the tracker read" side onClose={onClose}>
      <form className="try" onSubmit={(e) => { e.preventDefault(); onAdd({ id: `test-${Date.now()}`, from, subject, body, at: new Date().toISOString() }) }}>
        <h3>Try your own email</h3>
        <label>From<input required value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
        <label>Message<textarea required rows={3} value={body} onChange={(e) => setBody(e.target.value)} /></label>
        <button className="btn dark">Read this email</button>
        <p className="note">It stays in this browser. Use a company from the tracker.</p>
      </form>
      <ol className="mails" aria-live="polite">
        {newest.map((read) => (
          <li key={read.email.id}>
            <div className="mail-top"><b>{read.email.from}</b><time>{longDate(read.email.at)}</time></div>
            <div>{read.email.subject}</div>
            <p className="mail-body">{read.email.body}</p>
            <Verdict read={read} jobs={jobs} />
          </li>
        ))}
      </ol>
      <button className="btn" onClick={onDisconnect}>Disconnect email</button>
    </Modal>
  )
}
