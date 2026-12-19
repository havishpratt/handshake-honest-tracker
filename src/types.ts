export type Stage = 'test' | 'screen' | 'round1' | 'onsite'

export type EventKind =
  | 'saved' | 'left_for_site' | 'incomplete' | 'applied'
  | Stage
  | 'offer' | 'hired' | 'rejected'

export type Source = 'handshake' | 'student' | 'email'

export interface JobEvent {
  kind: EventKind
  at: string
  source: Source
  emailId?: string
}

export interface Job {
  id: string
  company: string
  color: string
  role: string
  location: string
  deadline: string
  /** Only what Handshake or the student reported. Email events are derived. */
  events: JobEvent[]
}

export interface Email {
  id: string
  from: string
  subject: string
  body: string
  at: string
}

export interface Reading {
  kind: EventKind | null
  /** Jobs this email could be about. */
  jobIds: string[]
  /** True when the tracker can update without asking. */
  sure: boolean
  /** The words that decided it, so the student can check the reasoning. */
  evidence: string
}

/** The student's answer about one email: a job id, or 'ignored'. */
export type Decisions = Record<string, string>

export interface AppState {
  version: 1
  jobs: Job[]
  emails: Email[]
  connected: boolean
  decisions: Decisions
}

export type Status =
  | 'saved' | 'started' | 'closed' | 'applied' | 'interviewing' | 'offer' | 'hired' | 'declined'

export interface TrackedJob extends Job {
  /** Every event, oldest first, including those read from email. */
  timeline: JobEvent[]
  status: Status
  stage: Stage | null
  /** The event that set the current status. */
  latest: JobEvent
}
