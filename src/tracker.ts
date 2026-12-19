import { readEmail } from './readEmail'
import type { AppState, Email, Job, JobEvent, Reading, Stage, Status, TrackedJob } from './types'

export const STAGES: Stage[] = ['test', 'screen', 'round1', 'onsite']
const isStage = (kind: string): kind is Stage => (STAGES as string[]).includes(kind)

export interface ReadEmail {
  email: Email
  reading: Reading
  /** The job this email updates, or null if it changes nothing. */
  jobId: string | null
  /** True when the student needs to say which job it belongs to. */
  needsAnswer: boolean
}

export function readInbox({ emails, jobs, decisions }: AppState): ReadEmail[] {
  return emails.map((email) => {
    const reading = readEmail(email, jobs)
    const decision = decisions[email.id]
    if (!reading.kind || decision === 'ignored') return { email, reading, jobId: null, needsAnswer: false }
    if (decision) return { email, reading, jobId: decision, needsAnswer: false }
    return { email, reading, jobId: reading.sure ? reading.jobIds[0] : null, needsAnswer: !reading.sure }
  })
}

function resolve(timeline: JobEvent[], deadline: string, now: Date) {
  let status: Status = 'saved'
  let stage: Stage | null = null
  let latest = timeline[0]
  for (const event of timeline) {
    let next: Status | null = null
    // A new visit makes an earlier "incomplete" out of date, so the tracker asks again.
    if (event.kind === 'left_for_site' || event.kind === 'incomplete') next = status === 'saved' || status === 'started' ? 'started' : null
    // A late receipt must not pull an interview back to Applied.
    else if (event.kind === 'applied') next = status === 'saved' || status === 'started' ? 'applied' : null
    else if (isStage(event.kind)) next = 'interviewing'
    else if (event.kind === 'offer') next = 'offer'
    else if (event.kind === 'hired') next = 'hired'
    else if (event.kind === 'rejected') next = 'declined'
    if (next) {
      status = next
      latest = event
      if (isStage(event.kind)) stage = event.kind
    }
  }
  if (status === 'started' && new Date(deadline) < now) status = 'closed'
  return { status, stage, latest }
}

/** Builds what the page shows. Nothing here is stored, so disconnecting email undoes all of it. */
export function trackJobs(state: AppState, now = new Date()): TrackedJob[] {
  const inbox = state.connected ? readInbox(state) : []
  return state.jobs.map((job: Job) => {
    const fromEmail: JobEvent[] = inbox
      .filter((r) => r.jobId === job.id)
      .map(({ email, reading }) => ({ kind: reading.kind!, at: email.at, source: 'email', emailId: email.id }))
    const timeline = [...job.events, ...fromEmail].sort((a, b) => a.at.localeCompare(b.at))
    return { ...job, timeline, ...resolve(timeline, job.deadline, now) }
  })
}

/** Calendar days, so a deadline tonight is 0 and one tomorrow is 1. Rounding absorbs clock changes. */
export const daysUntil = (iso: string, now = new Date()) =>
  Math.round((new Date(iso).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86_400_000)
