import { describe, expect, it } from 'vitest'
import { createDemo, receiptFor } from './data'
import { readEmail } from './readEmail'
import { daysUntil, readInbox, trackJobs } from './tracker'
import type { AppState, Email } from './types'

const now = new Date('2026-12-19T15:00:00')
const demo = (patch: Partial<AppState> = {}): AppState => ({ ...createDemo(now), ...patch })
const { jobs } = demo()
const read = (body: string, from = 'Fernway Talent', subject = 'Hello') =>
  readEmail({ id: 'x', from, subject, body, at: now.toISOString() } as Email, jobs)
const find = (state: AppState, id: string) => trackJobs(state, now).find((j) => j.id === id)!

describe('reading an email', () => {
  it.each([
    ['Thank you for applying.', 'applied'],
    ['Your coding challenge is ready.', 'test'],
    ['Can we book a phone screen?', 'screen'],
    ['You are confirmed for Round 1.', 'round1'],
    ['Welcome to your virtual onsite.', 'onsite'],
    ['We are extending you an offer.', 'offer'],
    ['You haven’t finished your application.', 'incomplete'],
    ['We will not be moving forward.', 'rejected'],
  ])('%s -> %s', (body, kind) => expect(read(body)).toMatchObject({ kind, sure: true }))

  it('does not treat a possible interview as a real one', () =>
    expect(read('Thanks for applying. If selected, you will have a first-round interview.').kind).toBe('applied'))
  it('does not mistake "unable to offer" for an offer', () =>
    expect(read('We are unable to offer you the internship.').kind).toBe('rejected'))
  it('does not mistake an invitation for an offer', () =>
    expect(read('We are happy to offer you an interview.')).toMatchObject({ kind: 'round1', sure: false }))
  it('uses the newest stage when an email mentions two', () =>
    expect(read('You passed the first round. Next is a virtual onsite.').kind).toBe('onsite'))
  it('ignores senders that are not in the tracker', () =>
    expect(read('Ace your virtual onsite!', 'Campus Career Digest').kind).toBeNull())
  it('does not match a company name inside another word', () =>
    expect(read('Round 1', 'Fernwayside Cafe').jobIds).toEqual([]))
  it('asks when a company has two roles, and not when the role is named', () => {
    expect(read('Join us for Round 1.', 'Marlowe Bank')).toMatchObject({ sure: false, jobIds: ['marlowe-swe', 'marlowe-sec'] })
    expect(read('Round 1 for the Cybersecurity Intern role.', 'Marlowe Bank')).toMatchObject({ sure: true, jobIds: ['marlowe-sec'] })
  })
})

describe('tracking jobs', () => {
  it('never calls a click on an employer link "applied"', () =>
    expect(find(demo(), 'northwind').status).toBe('started'))

  it('reads the demo inbox as intended', () => {
    const got = Object.fromEntries(trackJobs(demo({ connected: true }), now).map((j) => [j.id, j.stage ? `${j.status}:${j.stage}` : j.status]))
    expect(got).toEqual({
      northwind: 'started', alderway: 'started', cinder: 'applied', 'marlowe-swe': 'started', 'marlowe-sec': 'started',
      pinecrest: 'saved', fernway: 'interviewing:test', voltmeadow: 'interviewing:round1', harbor: 'interviewing:onsite',
      saltmarsh: 'offer:onsite', thistle: 'declined', oakline: 'closed',
    })
    expect(readInbox(demo()).filter((r) => r.needsAnswer).map((r) => r.email.id)).toEqual(['e3'])
  })

  it('removes every email update when email is disconnected', () => {
    expect(trackJobs(demo(), now).some((j) => j.timeline.some((e) => e.source === 'email'))).toBe(false)
    expect(find(demo(), 'harbor').status).toBe('applied')
  })

  it('follows the student’s answer about an email', () => {
    expect(find(demo({ connected: true, decisions: { e3: 'marlowe-sec' } }), 'marlowe-sec').stage).toBe('round1')
    expect(find(demo({ connected: true, decisions: { e10: 'ignored' } }), 'harbor').stage).toBe('round1')
  })

  it('does not move an interview back when a receipt arrives late', () => {
    const state = demo({ connected: true })
    const late = { ...state, emails: [...state.emails, receiptFor(state.jobs.find((j) => j.id === 'harbor')!, now)] }
    expect(find(late, 'harbor').stage).toBe('onsite')
  })

  it('asks again after a new visit to the employer’s site', () => {
    const state = demo({ connected: true })
    expect(find(state, 'alderway').latest.kind).toBe('incomplete')
    const visited = state.jobs.map((j) => j.id === 'alderway'
      ? { ...j, events: [...j.events, { kind: 'left_for_site' as const, source: 'handshake' as const, at: now.toISOString() }] } : j)
    expect(find({ ...state, jobs: visited }, 'alderway')).toMatchObject({ status: 'started', latest: { kind: 'left_for_site' } })
  })

  it('confirms a started job when its receipt arrives', () => {
    const state = demo({ connected: true })
    expect(find({ ...state, emails: [receiptFor(state.jobs[0], now)] }, 'northwind').status).toBe('applied')
  })
})

it('counts deadlines in calendar days', () => {
  expect(daysUntil('2026-12-19T23:00:00', now)).toBe(0)
  expect(daysUntil('2026-12-20T01:00:00', now)).toBe(1)
  expect(daysUntil('2026-12-21T23:00:00', now)).toBe(2)
  expect(daysUntil('2026-12-18T23:00:00', now)).toBe(-1)
})
