import type { Email, EventKind, Job, Reading } from './types'

/**
 * Checked top to bottom, first match wins. Outcomes come before stages because
 * a rejection or an offer often mentions the interview that led to it, and later
 * stages come before earlier ones for the same reason.
 */
const RULES: [EventKind, RegExp][] = [
  ['rejected', /not (?:be )?moving forward|won't be moving forward|unable to (?:offer|move)|(?:move|moving|proceed|proceeding)(?: forward)? with other|no longer (?:being )?consider\w*|position has been filled/i],
  ['offer', /offer letter|extend(?:ing)? (?:you )?(?:an|a formal|our) offer|offer you (?:the|a) (?:position|role|internship)/i],
  ['incomplete', /application (?:is|remains) (?:still )?(?:incomplete|unfinished)|finish your application|haven't (?:finished|submitted|completed) your application/i],
  ['onsite', /\bvirtual on-?site\b|\bon-?site (?:interviews?|loop)\b|\bfinal[- ]round\b|\bsuperday\b/i],
  ['round1', /\b(?:first|1st)[- ]round\b|\bround (?:1|one)\b|\btechnical interview\b/i],
  ['screen', /\b(?:recruiter|phone) (?:screen|call)\b|\bintroductory call\b/i],
  ['test', /\b(?:online|coding|technical) (?:assessment|challenge|test)\b/i],
  ['applied', /thank(?:s| you) for (?:applying|your application|submitting)|(?:received|got) your application|application (?:was |has been |is )?(?:received|submitted)/i],
]

const CONDITIONAL = /\b(?:if|may|might|should you|typically|usually)\b/i

const clean = (text: string) => text.replace(/[‘’]/g, "'")

/** Drops "If selected, you'll be invited to an interview": a possibility, not an event. */
const statements = (text: string) =>
  clean(text).split(/(?<=[.!?])\s+|\n+/).filter((s) => s && !CONDITIONAL.test(s))

const mentions = (text: string, phrase: string) =>
  new RegExp(`(?<!\\w)${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`, 'i').test(text)

function findJobs(email: Email, jobs: Job[]): Job[] {
  const heading = `${email.from}\n${email.subject}`
  const inHeading = jobs.filter((j) => mentions(heading, j.company))
  const found = inHeading.length ? inHeading : jobs.filter((j) => mentions(email.body, j.company))
  const byRole = found.filter((j) => mentions(`${email.subject}\n${email.body}`, j.role))
  return byRole.length ? byRole : found
}

export function readEmail(email: Email, jobs: Job[]): Reading {
  const jobIds = findJobs(email, jobs).map((j) => j.id)
  const none: Reading = { kind: null, jobIds, sure: false, evidence: '' }
  if (!jobIds.length) return none

  const parts = statements(`${email.subject}\n${email.body}`)
  for (const [kind, pattern] of RULES) {
    for (const part of parts) {
      const match = part.match(pattern)
      if (match) return { kind, jobIds, sure: jobIds.length === 1, evidence: match[0] }
    }
  }

  // An interview with no round named: worth asking about, not worth guessing.
  for (const part of parts) {
    const match = part.match(/\binterview\b/i)
    if (match) return { kind: 'round1', jobIds, sure: false, evidence: match[0] }
  }
  return none
}
