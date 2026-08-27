import { HAIRS, SKINS } from './names'
import type { GameState } from './types'

export const SAVE_VERSION = 8

export function migrate(raw: unknown): GameState | null {
  if (!raw || typeof raw !== 'object') return null
  const s = raw as Partial<GameState>
  if (typeof s.firstName !== 'string' || typeof s.lastName !== 'string') return null
  if (!s.stats || typeof s.stats !== 'object') return null

  return {
    id: s.id ?? 'legacy',
    saveVersion: SAVE_VERSION,
    firstName: s.firstName,
    lastName: s.lastName,
    gender: s.gender ?? 'nonbinary',
    country: s.country ?? 'United States',
    city: s.city ?? 'Unknown',
    age: s.age ?? 0,
    yearBorn: s.yearBorn ?? new Date().getFullYear(),
    stats: {
      happiness: s.stats.happiness ?? 50,
      health: s.stats.health ?? 50,
      smarts: s.stats.smarts ?? 50,
      looks: s.stats.looks ?? 50,
    },
    karma: s.karma ?? 50,
    money: s.money ?? 0,
    fame: s.fame ?? 0,
    wealth: s.wealth ?? 'comfortable',
    education: s.education ?? { stage: 'none', yearsDone: 0, gpa: 3 },
    job: s.job ?? null,
    retired: Boolean(s.retired),
    married: Boolean(s.married),
    people: s.people ?? [],
    assets: s.assets ?? [],
    log: s.log ?? [],
    queue: s.queue ?? [],
    dead: Boolean(s.dead),
    deathCause: s.deathCause,
    appearance: s.appearance ?? { skin: SKINS[0]!, hair: HAIRS[0]!, hairLong: false },
    criminalRecord: s.criminalRecord ?? 0,
    flags: s.flags ?? [],
    yearActions: s.yearActions ?? {},
    trait: s.trait ?? 'ordinary',
    pet: s.pet ?? null,
    jailYears: s.jailYears ?? 0,
    ribbons: s.ribbons ?? [],
    lastUnlocks: [],
    ailments: s.ailments ?? [],
    loan: s.loan ?? null,
    hobby: s.hobby ?? null,
    hobbyYears: s.hobbyYears ?? 0,
    club: s.club ?? null,
    clubYears: s.clubYears ?? 0,
    lastRecap: s.lastRecap ?? null,
    heirId: s.heirId ?? null,
  }
}
