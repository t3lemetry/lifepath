import type { ClubId, QueuedEvent, Stats } from './types'
import { uid } from './util'

export const CLUBS: {
  id: ClubId
  label: string
  yearly: Partial<Stats> & { fame?: number }
}[] = [
  { id: 'debate', label: 'Debate', yearly: { smarts: 3, happiness: 1 } },
  { id: 'sports', label: 'Athletics', yearly: { health: 3, looks: 1 } },
  { id: 'band', label: 'Band', yearly: { happiness: 2, looks: 1, fame: 1 } },
  { id: 'drama', label: 'Drama', yearly: { happiness: 3, looks: 1 } },
  { id: 'stem', label: 'Robotics', yearly: { smarts: 3 } },
]

export function clubLabel(id: ClubId | null | undefined): string | undefined {
  if (!id) return undefined
  return CLUBS.find((c) => c.id === id)?.label
}

export function clubYearly(id: ClubId) {
  return CLUBS.find((c) => c.id === id)?.yearly ?? { happiness: 1 }
}

export function clubPicker(): QueuedEvent {
  return {
    id: uid(),
    title: 'After the bell',
    body: 'A flyer wall, a gym that smells like varnish, and a room that will know your name if you keep showing up.',
    choices: CLUBS.map((c) => ({
      id: c.id,
      label: c.label,
      effects: [
        {
          club: c.id,
          stats: { happiness: 4 },
          log: `You joined ${c.label.toLowerCase()}.`,
          logTone: 'special' as const,
          logIcon: '🏫',
        },
      ],
    })),
  }
}
