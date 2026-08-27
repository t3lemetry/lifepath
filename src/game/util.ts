import type { Gender, GameState, LogEntry, LogTone, QueuedEvent } from './types'

export function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(n)))
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3)
}

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!
}

export function chance(p: number): boolean {
  return Math.random() < p
}

export function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export function formatMoney(n: number): string {
  const sign = n < 0 ? '-' : ''
  return `${sign}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`
}

export function they(gender: Gender): {
  they: string
  them: string
  their: string
  They: string
} {
  if (gender === 'male') {
    return { they: 'he', them: 'him', their: 'his', They: 'He' }
  }
  if (gender === 'female') {
    return { they: 'she', them: 'her', their: 'her', They: 'She' }
  }
  return { they: 'they', them: 'them', their: 'their', They: 'They' }
}

export function fullName(state: Pick<GameState, 'firstName' | 'lastName'>): string {
  return `${state.firstName} ${state.lastName}`
}

export function deathRisk(age: number): number {
  if (age < 40) return 0.00035
  if (age < 55) return 0.004
  if (age < 65) return 0.012
  if (age < 75) return 0.025
  if (age < 85) return 0.055
  if (age < 95) return 0.11
  return 0.2
}

export function logEntry(
  age: number,
  text: string,
  tone: LogTone = 'neutral',
  icon = '•',
): LogEntry {
  return { id: uid(), age, text, tone, icon }
}

export function notice(title: string, body: string, effects: QueuedEvent['choices'][0]['effects'] = []): QueuedEvent {
  return {
    id: uid(),
    title,
    body,
    choices: [{ id: 'ok', label: 'OK', effects }],
  }
}

export function weightedPick<T>(items: { item: T; w: number }[]): T | null {
  const live = items.filter((i) => i.w > 0)
  const total = live.reduce((s, i) => s + i.w, 0)
  if (total <= 0) return null
  let roll = Math.random() * total
  for (const i of live) {
    roll -= i.w
    if (roll <= 0) return i.item
  }
  return live.at(-1)?.item ?? null
}

export function bumpAction(state: GameState, key: string): GameState {
  return {
    ...state,
    yearActions: {
      ...state.yearActions,
      [key]: (state.yearActions[key] ?? 0) + 1,
    },
  }
}

export function actionCount(state: GameState, key: string): number {
  return state.yearActions[key] ?? 0
}

export function relationLabel(relation: string): string {
  switch (relation) {
    case 'parent':
      return 'Parent'
    case 'sibling':
      return 'Sibling'
    case 'friend':
      return 'Friend'
    case 'partner':
      return 'Partner'
    case 'child':
      return 'Child'
    case 'ex':
      return 'Ex'
    default:
      return relation
  }
}
