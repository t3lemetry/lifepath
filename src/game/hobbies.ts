import type { HobbyId, QueuedEvent, Stats } from './types'
import { uid } from './util'

export const HOBBIES: {
  id: HobbyId
  label: string
  yearly: Partial<Stats> & { fame?: number }
}[] = [
  { id: 'music', label: 'Music', yearly: { happiness: 2, looks: 1, fame: 1 } },
  { id: 'sport', label: 'Sport', yearly: { health: 3, looks: 1 } },
  { id: 'art', label: 'Art', yearly: { happiness: 3 } },
  { id: 'cooking', label: 'Cooking', yearly: { happiness: 2, health: 1 } },
  { id: 'writing', label: 'Writing', yearly: { smarts: 3, happiness: 1 } },
  { id: 'gaming', label: 'Games', yearly: { happiness: 3, smarts: 1 } },
]

export function hobbyLabel(id: HobbyId | null | undefined): string | undefined {
  if (!id) return undefined
  return HOBBIES.find((h) => h.id === id)?.label
}

export function hobbyYearly(id: HobbyId) {
  return HOBBIES.find((h) => h.id === id)?.yearly ?? { happiness: 1 }
}

export function hobbyPicker(): QueuedEvent {
  return {
    id: uid(),
    title: 'A way to spend the hours',
    body: 'Not a career. A thing you return to when the rest of the year is noise.',
    choices: HOBBIES.map((h) => ({
      id: h.id,
      label: h.label,
      effects: [
        {
          hobby: h.id,
          stats: { happiness: 4 },
          log: `You took up ${h.label.toLowerCase()}.`,
          logTone: 'special' as const,
          logIcon: '🎯',
        },
      ],
    })),
  }
}
