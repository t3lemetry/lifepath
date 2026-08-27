import type { QueuedEvent } from './types'
import { formatMoney, randInt, uid } from './util'

export const GIGS: { id: string; label: string; min: number; max: number }[] = [
  { id: 'dogs', label: 'Walk dogs', min: 35, max: 110 },
  { id: 'lawn', label: 'Mow a lawn', min: 28, max: 90 },
  { id: 'boxes', label: 'Move boxes', min: 40, max: 130 },
  { id: 'notes', label: 'Tutor for an hour', min: 30, max: 95 },
  { id: 'shift', label: 'Cover a shift', min: 50, max: 150 },
  { id: 'errands', label: 'Run errands', min: 22, max: 70 },
]

export function gigPicker(): QueuedEvent {
  return {
    id: uid(),
    title: 'A gig',
    body: 'Someone needs a pair of hands for an afternoon. This is not a career. It is a Saturday that pays.',
    choices: GIGS.map((g) => {
      const pay = randInt(g.min, g.max)
      return {
        id: g.id,
        label: `${g.label} · ${formatMoney(pay)}`,
        effects: [
          {
            money: pay,
            stats: { happiness: 2, health: -1 },
            log: `You took a gig (${g.label.toLowerCase()}) and made ${formatMoney(pay)}.`,
            logTone: 'good' as const,
            logIcon: '💵',
          },
        ],
      }
    }),
  }
}
