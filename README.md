# A job tracker that knows what actually happened

A prototype of Handshake's job tracker for students. It separates applications you **started** from ones you **sent**, and reads employer emails to keep each job up to date, from confirmation to offer.

**[Open the live prototype](https://havishpratt.github.io/handshake-honest-tracker/)**

Student project, not affiliated with Handshake. Every person, employer, job and email in it is made up.

![The tracker with email connected](docs/cover.png)

## The problem

When you click through to an employer's site, Handshake's tracker can mark the job "Applied" even if you never finished. I opened seven jobs marked "Applied" in my own tracker. Six loaded, and three of those job pages were still asking "Did you apply to this job?" A student can trust that label and miss the deadline.

Everything after applying is hard to see too. A coding test, a first round and a virtual onsite often happen over email, where the tracker can't see them.

## What it does

- **Started is not Applied.** Opening an employer's site marks a job Started until something confirms it.
- **Employer emails update the tracker.** It recognizes confirmations, unfinished applications, online assessments, recruiter calls, Round 1, virtual onsites, offers and rejections.
- **It shows its evidence.** Open a job to see the email and the exact words behind each update, and remove any that are wrong.
- **It asks when it isn't sure.** For example, when an email could be about either of two roles at the same company.
- **Deadlines come first.** Unconfirmed applications are listed by what closes soonest.

To try it: connect the demo inbox, open a job to see its history, then choose **See what it read** to check every email. Add `?view=loading`, `?view=error` or `?view=empty` to the address to see those states.

## Run it

Needs a current version of Node.

```bash
npm install
npm run dev
```

`npm test` runs the tests and `npm run build` makes the production build.

## How I worked with AI

I used Claude Code to look through the product, score ideas, write the code and tests, and draft this README. I chose the problem and directed what the tracker should do.

The rules I follow when working with an agent:

- Plan before building, and stop to re-plan when something goes wrong.
- Don't call something done until it has been run and checked.
- Fix root causes, and keep changes small.
- Check facts about the product instead of assuming them.

**One AI output I threw out:** Claude first added interview stages that students would set by hand. I questioned the point of a tracker that isn't automated, because a status you have to remember to update soon becomes wrong. We replaced it with stages read from employer emails.

## One choice in the code

Statuses are never stored. Each job keeps a list of dated events with who reported them, and [`src/tracker.ts`](src/tracker.ts) works out the status from that list plus the inbox. The label, stage and timeline therefore can't disagree, and disconnecting email removes all of its updates without any cleanup code.

Emails are read by ordered rules in [`src/readEmail.ts`](src/readEmail.ts), not an AI model. Rules are quick to test, and they can point to the exact words that matched. The cost is that they miss unusual wording.

## Assumptions

- **The inbox is simulated.** The page never connects to a real email account. The code that reads the emails is real and runs in your browser.
- A real version would need students' permission to read email, limited to employers in their tracker. Forwarding single emails would be a more private option.
- Handshake knows when a student leaves for an employer's site, because its job pages already ask about it.
- Most employers send a confirmation email. When none is found, the tracker says "Not confirmed" and asks.
- The rules expect English emails that name the company.

## How I'd tell if it works

I'd look at how many Started applications are finished before their deadline, compared with today's tracker. I'd also watch how often students press "This update is wrong", since a tracker that guesses badly is worse than one that asks.
