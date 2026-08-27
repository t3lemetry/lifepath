export interface Ailment {
  id: string
  label: string
  health: number
  happiness: number
}

export const AILMENTS: Ailment[] = [
  { id: 'asthma', label: 'Asthma', health: -3, happiness: -1 },
  { id: 'insomnia', label: 'Insomnia', health: -2, happiness: -4 },
  { id: 'migraines', label: 'Migraines', health: -3, happiness: -2 },
  { id: 'anxiety', label: 'Anxiety', health: -1, happiness: -5 },
]

export function ailmentById(id: string): Ailment | undefined {
  return AILMENTS.find((a) => a.id === id)
}
