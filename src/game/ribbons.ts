import type { GameState } from './types'

export const RIBBONS = [
  { id: 'graduate', name: 'Cap and gown', hint: 'Finish school' },
  { id: 'degree', name: 'Letters after your name', hint: 'Earn a degree' },
  { id: 'career', name: 'On the clock', hint: 'Get hired' },
  { id: 'married', name: 'I do', hint: 'Get married' },
  { id: 'parent', name: 'Next generation', hint: 'Have a child' },
  { id: 'home', name: 'Keys', hint: 'Own a house' },
  { id: 'million', name: 'Seven figures', hint: 'Reach $1,000,000 net worth' },
  { id: 'famous', name: 'Known', hint: 'Reach 50 fame' },
  { id: 'saint', name: 'Soft heart', hint: 'Reach 90 karma' },
  { id: 'outlaw', name: 'Record', hint: 'Collect 3 criminal marks' },
  { id: 'century', name: 'One hundred', hint: 'Turn 100' },
  { id: 'traveler', name: 'New map', hint: 'Emigrate' },
  { id: 'companion', name: 'Companion', hint: 'Have a pet' },
  { id: 'scholar', name: 'Dean’s list', hint: 'Graduate with GPA 3.7+' },
  { id: 'hobbyist', name: 'A life besides work', hint: 'Keep a hobby for 3 years' },
  { id: 'landlord', name: 'Keys for someone else', hint: 'Rent out a house' },
  { id: 'letter', name: 'After the bell', hint: 'Stay in a club for 3 years' },
  { id: 'will', name: 'In writing', hint: 'Name an heir' },
] as const

export type RibbonId = (typeof RIBBONS)[number]['id']

export function ribbonName(id: string): string {
  return RIBBONS.find((r) => r.id === id)?.name ?? id
}

function worth(state: GameState): number {
  return state.money + state.assets.reduce((sum, asset) => sum + asset.value, 0)
}

export function unlockRibbons(state: GameState): GameState {
  const have = new Set(state.ribbons)
  const newly: string[] = []
  const earn = (id: RibbonId, ok: boolean) => {
    if (ok && !have.has(id)) {
      newly.push(id)
      have.add(id)
    }
  }

  earn('graduate', state.education.stage === 'graduated' || Boolean(state.education.degree) || state.education.yearsDone >= 12)
  earn('degree', Boolean(state.education.degree))
  earn('career', Boolean(state.job) || state.retired || state.flags.includes('hadJob'))
  earn('married', state.married || state.flags.includes('married'))
  earn('parent', state.people.some((p) => p.relation === 'child'))
  earn('home', state.assets.some((a) => a.kind === 'house'))
  earn('million', worth(state) >= 1_000_000)
  earn('famous', state.fame >= 50)
  earn('saint', state.karma >= 90)
  earn('outlaw', state.criminalRecord >= 3)
  earn('century', state.age >= 100)
  earn('traveler', state.flags.includes('emigrated'))
  earn('companion', Boolean(state.pet))
  earn('scholar', Boolean(state.education.degree) && state.education.gpa >= 3.7)
  earn('hobbyist', (state.hobbyYears ?? 0) >= 3)
  earn('landlord', state.assets.some((a) => a.kind === 'house' && a.rented))
  earn('letter', (state.clubYears ?? 0) >= 3)
  earn('will', Boolean(state.heirId))

  if (newly.length === 0) {
    return { ...state, lastUnlocks: [] }
  }
  return {
    ...state,
    ribbons: [...state.ribbons, ...newly],
    lastUnlocks: newly,
    log: [
      ...newly.map((id) => ({
        id: `ribbon-${id}-${state.age}`,
        age: state.age,
        text: `Ribbon: ${ribbonName(id)}.`,
        tone: 'special' as const,
        icon: '🏅',
      })),
      ...state.log,
    ].slice(0, 200),
  }
}
