import type { AppState, Email, EventKind, Job, JobEvent, Source } from './types'

/** Everything here is invented. Dates are relative to today so the demo never looks stale. */
export function createDemo(now = new Date()): AppState {
  const day = (offset: number, hour = 10) => {
    const d = new Date(now)
    d.setDate(d.getDate() + offset)
    d.setHours(hour, 0, 0, 0)
    return d.toISOString()
  }
  const ev = (kind: EventKind, offset: number, source: Source = 'handshake'): JobEvent => ({ kind, at: day(offset, 9), source })
  const job = (id: string, company: string, color: string, role: string, location: string, due: number, events: JobEvent[]): Job =>
    ({ id, company, color, role, location, deadline: day(due, 23), events })
  const mail = (id: string, offset: number, from: string, subject: string, body: string): Email =>
    ({ id, from, subject, body, at: day(offset) })

  return {
    version: 1,
    connected: false,
    decisions: {},
    jobs: [
      job('northwind', 'Northwind Labs', '#3B2FD9', 'Software Engineer Intern', 'Baltimore, MD', 2, [ev('left_for_site', -1)]),
      job('alderway', 'Alderway Health', '#0F7B6C', 'Backend Engineering Intern', 'Remote', 5, [ev('left_for_site', -4)]),
      job('cinder', 'Cinder Robotics', '#C2410C', 'Robotics Software Intern', 'Pittsburgh, PA', 19, [ev('left_for_site', -3)]),
      job('marlowe-swe', 'Marlowe Bank', '#1E3A5F', 'Software Engineer Intern', 'New York, NY', 12, [ev('left_for_site', -13)]),
      job('marlowe-sec', 'Marlowe Bank', '#1E3A5F', 'Cybersecurity Intern', 'New York, NY', 12, [ev('left_for_site', -13)]),
      job('pinecrest', 'Pinecrest Software', '#166534', 'Frontend Engineer Intern', 'Raleigh, NC', 9, [ev('saved', -2)]),
      job('fernway', 'Fernway', '#7C3AED', 'Full Stack Intern', 'Remote', 15, [ev('left_for_site', -16)]),
      job('voltmeadow', 'Voltmeadow', '#A16207', 'Platform Engineering Intern', 'Austin, TX', 3, [ev('left_for_site', -25)]),
      job('harbor', 'Harbor Analytics', '#0369A1', 'Data Engineering Intern', 'Boston, MA', -8, [ev('applied', -36)]),
      job('saltmarsh', 'Saltmarsh Games', '#BE185D', 'Gameplay Engineer Intern', 'Seattle, WA', -20, [ev('applied', -48)]),
      job('thistle', 'Thistlecraft', '#4D7C0F', 'Mobile Developer Intern', 'Denver, CO', -12, [ev('applied', -40)]),
      job('oakline', 'Oakline Systems', '#57534E', 'QA Automation Intern', 'Reston, VA', -30, [ev('left_for_site', -44)]),
    ],
    emails: [
      mail('e1', -3, 'Alderway Health Careers', 'Your application is still incomplete', 'Hi Jordan, you started the Backend Engineering Intern application but there are two sections left. Sign in to pick up where you stopped.'),
      mail('e2', -3, 'Cinder Robotics Recruiting', 'We received your application', 'Hi Jordan, thanks for applying to be a Robotics Software Intern. If selected, you will be invited to a technical interview.'),
      mail('e3', -12, 'Marlowe Bank Campus Team', 'Invitation to interview', 'Hi Jordan, we enjoyed reading your application and would like to schedule a first-round interview. Please share your availability for next week.'),
      mail('e4', -15, 'Fernway Talent', 'Thanks for applying to Fernway', 'Hi Jordan, your Full Stack Intern application has been received.'),
      mail('e5', -6, 'Fernway Talent', 'Your next step at Fernway', 'Hi Jordan, please complete the online assessment within seven days. It takes about 70 minutes.'),
      mail('e6', -24, 'Voltmeadow People Team', 'Application received', 'Hi Jordan, thank you for your application to Voltmeadow.'),
      mail('e7', -11, 'Voltmeadow People Team', 'Recruiter call', 'Hi Jordan, I would love to set up a 20 minute recruiter call to talk about the Platform Engineering Intern role.'),
      mail('e8', -2, 'Voltmeadow People Team', 'Round 1 with Voltmeadow', 'Hi Jordan, great speaking with you. You are confirmed for Round 1 with two of our engineers.'),
      mail('e9', -18, 'Harbor Analytics Recruiting', 'Technical interview confirmed', 'Hi Jordan, your technical interview for the Data Engineering Intern role is confirmed.'),
      mail('e10', -1, 'Harbor Analytics Recruiting', 'Next: your virtual onsite', 'Hi Jordan, the team enjoyed your first round. We would like to invite you to a virtual onsite with four short interviews.'),
      mail('e11', -19, 'Saltmarsh Games', 'Virtual onsite details', 'Hi Jordan, here is the schedule for your virtual onsite with the gameplay team.'),
      mail('e12', -2, 'Saltmarsh Games', 'Good news from Saltmarsh', 'Hi Jordan, after your final round we are excited to extend you an offer. Your offer letter is attached.'),
      mail('e13', -9, 'Thistlecraft Hiring', 'Update on your application', 'Hi Jordan, thank you for your time in the first round. We are unable to offer you a place this summer.'),
      mail('e14', -5, 'Campus Career Digest', 'How to ace your virtual onsite', 'Five ways to prepare for a virtual onsite, and what to do after you get an offer letter.'),
    ],
  }
}

/** The confirmation an employer sends after a simulated submission. */
export const receiptFor = (job: Job, now = new Date()): Email => ({
  id: `receipt-${job.id}-${now.getTime()}`,
  from: `${job.company} Careers`,
  subject: 'We received your application',
  body: `Hi Jordan, thanks for applying for the ${job.role} role at ${job.company}.`,
  at: now.toISOString(),
})
