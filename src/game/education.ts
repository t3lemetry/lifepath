import type { Major, QueuedEvent } from './types'
import { uid } from './util'

export const MAJORS: { id: Major; label: string; degree: string; fields: string[] }[] = [
  { id: 'arts', label: 'Arts', degree: 'Bachelor of Arts', fields: ['Arts', 'Media', 'Education'] },
  { id: 'science', label: 'Science', degree: 'Bachelor of Science', fields: ['Science', 'Health'] },
  { id: 'business', label: 'Business', degree: 'Bachelor of Business', fields: ['Business'] },
  { id: 'engineering', label: 'Engineering', degree: 'Bachelor of Engineering', fields: ['Tech', 'Transport', 'Trades'] },
  { id: 'medicine', label: 'Medicine', degree: 'Bachelor of Medicine', fields: ['Health'] },
  { id: 'law', label: 'Law', degree: 'Bachelor of Laws', fields: ['Law', 'Public'] },
]

export function majorLabel(id: Major | undefined): string | undefined {
  if (!id) return undefined
  return MAJORS.find((m) => m.id === id)?.label
}

export function degreeFor(id: Major | undefined): string {
  return MAJORS.find((m) => m.id === id)?.degree ?? 'Bachelor of Arts'
}

export function majorPicker(): QueuedEvent {
  return {
    id: uid(),
    title: 'Declare a major',
    body: 'A counselor slides a form across a desk that has seen too many highlighters. This choice will follow you into job interviews.',
    choices: MAJORS.map((m) => ({
      id: m.id,
      label: m.label,
      hint: m.degree,
      effects: [
        {
          major: m.id,
          stats: { smarts: 2 },
          log: `You declared a ${m.label} major.`,
          logTone: 'special' as const,
          logIcon: '🎓',
        },
      ],
    })),
  }
}
