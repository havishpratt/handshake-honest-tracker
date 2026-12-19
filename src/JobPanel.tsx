import { dueText, EVENT_LABEL, longDate, sourceText, STAGE_LABEL, statusText } from './labels'
import { Icon } from './icons'
import { Modal } from './Modal'
import { daysUntil, STAGES, type ReadEmail } from './tracker'
import type { TrackedJob } from './types'

export function StageBar({ job }: { job: TrackedJob }) {
  if (job.status !== 'interviewing' || !job.stage) return null
  const at = STAGES.indexOf(job.stage)
  return <span className="stagebar" aria-hidden="true">{STAGES.map((s, i) => <i key={s} className={i <= at ? 'on' : ''} title={STAGE_LABEL[s]} />)}</span>
}

export function JobPanel({ job, inbox, onApplied, onContinue, onAccept, onWrong, onClose }: {
  job: TrackedJob; inbox: ReadEmail[]
  onApplied: () => void; onContinue: () => void; onAccept: () => void; onWrong: (emailId: string) => void; onClose: () => void
}) {
  const days = daysUntil(job.deadline)
  const unsent = job.status === 'started' || job.status === 'closed'
  return (
    <Modal title={job.role} side onClose={onClose}>
      <p className="sub">{job.company} · {job.location}</p>
      <div className="now"><span className={`chip ${job.status}`}>{statusText(job)}</span><StageBar job={job} />
        {(unsent || job.status === 'saved') && <span className={days <= 3 ? 'due soon' : 'due'}>{dueText(days)}</span>}</div>
      <div className="actions">
        {unsent && <button className="btn dark" onClick={onApplied}>Yes, I applied</button>}
        {job.status === 'started' && <button className="btn" onClick={onContinue}>Continue application <Icon name="out" size={16} /></button>}
        {job.status === 'saved' && <button className="btn dark" onClick={onContinue}>Apply <Icon name="out" size={16} /></button>}
        {job.status === 'offer' && <button className="btn dark" onClick={onAccept}>I accepted this offer</button>}
      </div>
      <h3>What happened</h3>
      <ol className="timeline">
        {[...job.timeline].reverse().map((event, i) => {
          const read = inbox.find((r) => r.email.id === event.emailId)
          return (
            <li key={`${event.at}-${event.kind}-${i}`}>
              <b>{EVENT_LABEL[event.kind]}</b>
              <span className="sub">{longDate(event.at)} · {sourceText(event)}</span>
              {read && (
                <details>
                  <summary>Found “{read.reading.evidence}”</summary>
                  <p><b>{read.email.subject}</b><br />{read.email.body}</p>
                  <button className="link" onClick={() => onWrong(read.email.id)}>This update is wrong</button>
                </details>
              )}
            </li>
          )
        })}
      </ol>
    </Modal>
  )
}
