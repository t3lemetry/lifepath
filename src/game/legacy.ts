import { hobbyLabel } from './hobbies'
import type { GameState } from './types'

export function epitaph(state: GameState): string {
  const span = `${state.yearBorn}–${state.yearBorn + state.age}`
  const job = state.job?.title ?? (state.retired ? 'retired' : null)
  const kids = state.people.filter((p) => p.relation === 'child').length
  const bits = [
    `${state.firstName} ${state.lastName} (${span}) of ${state.city}`,
    job ? `worked as a ${job.toLowerCase()}` : null,
    kids > 0 ? `left ${kids} ${kids === 1 ? 'child' : 'children'}` : null,
    state.hobby ? `kept up ${hobbyLabel(state.hobby)?.toLowerCase()}` : null,
    `died of ${state.deathCause ?? 'natural causes'}`,
  ].filter((part): part is string => Boolean(part))
  return `${bits.join('; ')}.`
}
