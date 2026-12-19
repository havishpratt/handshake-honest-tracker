import type { EventKind, JobEvent, Stage, Status, TrackedJob } from './types'

export const STAGE_LABEL: Record<Stage, string> = {
  test: 'Online assessment', screen: 'Recruiter call', round1: 'Round 1', onsite: 'Virtual onsite',
}
export const STATUS_LABEL: Record<Status, string> = {
  saved: 'Saved', started: 'Started', closed: 'Closed', applied: 'Applied',
  interviewing: 'Interviewing', offer: 'Offer', hired: 'Hired', declined: 'Declined',
}
export const EVENT_LABEL: Record<EventKind, string> = {
  ...STAGE_LABEL, saved: 'Saved', left_for_site: 'Opened the employer’s application', incomplete: 'Application not finished',
  applied: 'Applied', offer: 'Offer', hired: 'Offer accepted', rejected: 'Not moving forward',
}

export const statusText = (job: TrackedJob) =>
  job.status === 'interviewing' && job.stage ? STAGE_LABEL[job.stage] : STATUS_LABEL[job.status]

const who = { handshake: 'Handshake', student: 'You', email: 'Employer email' }
export const sourceText = (event: JobEvent) => who[event.source]

export const proofText = (job: TrackedJob) =>
  (job.status === 'started' || job.status === 'closed') && job.latest.kind === 'left_for_site' ? 'Not confirmed' : sourceText(job.latest)

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' })
export const longDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export const dueText = (days: number) =>
  days < 0 ? 'Closed' : days === 0 ? 'Closes today' : days === 1 ? 'Closes tomorrow' : `Closes in ${days} days`
