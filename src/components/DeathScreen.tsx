import { livingKids, netWorth, reincarnateAsChild, resumeLines } from '../game/life'
import { epitaph } from '../game/legacy'
import { ribbonName } from '../game/ribbons'
import { formatMoney, fullName } from '../game/util'
import type { GameState } from '../game/types'
import { Portrait } from './Portrait'

export function DeathScreen({
  state,
  onNewLife,
  onPlayAs,
}: {
  state: GameState
  onNewLife: () => void
  onPlayAs: (next: GameState) => void
}) {
  const kids = livingKids(state)
  const job = state.job?.title ?? (state.retired ? 'Retired' : state.education.degree ?? 'No career')
  const heir = state.people.find((p) => p.id === state.heirId)

  return (
    <div className="death">
      <p className="eyebrow">Obituary</p>
      <Portrait appearance={state.appearance} age={state.age} happiness={40} size={96} />
      <h2>{fullName(state)}</h2>
      <p className="death-age">
        {state.yearBorn} – {state.yearBorn + state.age} · age {state.age}
      </p>
      <p className="lede">{epitaph(state)}</p>
      <ul className="obit-stats">
        <li>
          <span>Net worth</span>
          <strong>{formatMoney(netWorth(state))}</strong>
        </li>
        <li>
          <span>Career</span>
          <strong>{job}</strong>
        </li>
        <li>
          <span>Karma</span>
          <strong>{state.karma}</strong>
        </li>
        <li>
          <span>Family</span>
          <strong>{kids.length} {kids.length === 1 ? 'child' : 'children'}</strong>
        </li>
      </ul>
      {heir && <p className="lede">Will: {heir.name}</p>}
      {state.ribbons.length > 0 && (
        <p className="lede">{state.ribbons.map(ribbonName).join(' · ')}</p>
      )}
      {resumeLines(state).slice(2).map((line) => (
        <p key={line} className="lede">{line}</p>
      ))}
      {kids.length > 0 && (
        <div className="child-continue">
          <p>Continue as a child</p>
          {kids.map((k) => (
            <button key={k.id} type="button" className="btn ghost" onClick={() => onPlayAs(reincarnateAsChild(state, k.id))}>
              Play as {k.name} ({k.age}){state.heirId === k.id ? ' · heir' : ''}
            </button>
          ))}
        </div>
      )}
      <button type="button" className="btn gold" onClick={onNewLife}>
        New life
      </button>
    </div>
  )
}
