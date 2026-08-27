import type { GameState, Person } from './types'
import { chance, clamp, logEntry, pick } from './util'

export const NPC_JOBS = [
  'Teacher',
  'Nurse',
  'Barista',
  'Driver',
  'Clerk',
  'Cook',
  'Mechanic',
  'Designer',
  'Electrician',
  'Writer',
  'Paramedic',
  'Librarian',
  'Coder',
] as const

const STARTER_JOBS = ['Cashier', 'Barista', 'Stock Clerk', 'Tutor'] as const

export type NpcBeat = 'hire' | 'promote' | 'struggle' | 'retire' | 'idle'

export function pickNpcBeat(person: Person): NpcBeat {
  if (!person.alive || person.age < 16) return 'idle'
  if (person.age >= 65 && person.job && person.job !== 'Retired' && chance(0.22)) return 'retire'
  if (!person.job && chance(person.age < 18 ? 0.4 : 0.42)) return 'hire'
  if (person.job && person.job !== 'Retired' && chance(0.16)) return 'promote'
  if (person.job && person.job !== 'Retired' && chance(0.1)) return 'struggle'
  return 'idle'
}

export function applyNpcBeat(person: Person, beat: NpcBeat): { person: Person; text?: string } {
  switch (beat) {
    case 'hire': {
      const job = person.age < 18 ? pick(STARTER_JOBS) : pick(NPC_JOBS)
      return {
        person: { ...person, job },
        text: `${person.name} started working as a ${job.toLowerCase()}.`,
      }
    }
    case 'promote': {
      const options = NPC_JOBS.filter((j) => j !== person.job)
      const job = pick(options.length ? options : NPC_JOBS)
      return {
        person: { ...person, job },
        text: `${person.name} moved into a new role as a ${job.toLowerCase()}.`,
      }
    }
    case 'struggle': {
      return {
        person: { ...person, closeness: clamp(person.closeness - 4) },
        text: `${person.name} had a brutal year at work and had less left for you.`,
      }
    }
    case 'retire': {
      return {
        person: { ...person, job: 'Retired' },
        text: `${person.name} retired. The alarm clock lost a customer.`,
      }
    }
    default:
      return { person }
  }
}

export function tickNpcs(
  people: Person[],
  lastActions: Record<string, number> = {},
): { people: Person[]; logs: string[] } {
  const logs: string[] = []
  const updates = new Map<string, Person>()
  const order = [...people.filter((p) => p.alive)].sort(() => Math.random() - 0.5)
  for (const person of order) {
    if (logs.length >= 2) break
    let beat = pickNpcBeat(person)
    if (beat === 'struggle' && (lastActions[`time:${person.id}`] ?? 0) > 0) beat = 'idle'
    const result = applyNpcBeat(person, beat)
    if (!result.text) continue
    updates.set(person.id, result.person)
    logs.push(result.text)
  }
  return {
    people: people.map((p) => updates.get(p.id) ?? p),
    logs,
  }
}

export function applyNpcYear(state: GameState, lastActions: Record<string, number> = {}): GameState {
  const { people, logs } = tickNpcs(state.people, lastActions)
  if (logs.length === 0) return { ...state, people }
  return {
    ...state,
    people,
    log: [...logs.map((text) => logEntry(state.age, text, 'neutral', '👥')), ...state.log],
  }
}
