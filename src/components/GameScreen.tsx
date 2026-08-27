import { useEffect, useState } from 'react'
import { CAREERS, SHOP } from '../game/careers'
import { majorLabel } from '../game/education'
import { hobbyLabel } from '../game/hobbies'
import { clubLabel } from '../game/school'
import { act, ageUp, availableCareers, calendarYear, countries, netWorth, resolveChoice, resumeLines, type ActName } from '../game/life'
import { RIBBONS, ribbonName } from '../game/ribbons'
import { TRAIT_INFO } from '../game/traits'
import type { GameState, Person } from '../game/types'
import { formatMoney, fullName, relationLabel } from '../game/util'
import { Portrait } from './Portrait'

type Sheet = 'occupation' | 'relationships' | 'activities' | 'assets' | 'more' | null

export function GameScreen({
  state,
  setState,
  onNewLife,
}: {
  state: GameState
  setState: (s: GameState) => void
  onNewLife: () => void
}) {
  const [sheet, setSheet] = useState<Sheet>(null)
  const [person, setPerson] = useState<Person | null>(null)
  const event = state.queue[0]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select')) return
      if (event && /^[1-9]$/.test(e.key)) {
        const choice = event.choices[Number(e.key) - 1]
        if (choice) {
          e.preventDefault()
          setState(resolveChoice(state, choice.id))
        }
        return
      }
      if (e.key === 'Enter' && !event && !state.dead) {
        setState(ageUp(state))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state, event, setState])

  const doAct = (name: ActName, extra?: { personId?: string; careerId?: string; assetId?: string; country?: string }) => {
    setState(act(state, name, extra))
    setSheet(null)
    setPerson(null)
  }

  return (
    <div className="game">
      <header className="topbar">
        <div>
          <p className="name">{fullName(state)}</p>
          <p className="meta">
            {state.city}, {state.country} · {calendarYear(state)}
          </p>
        </div>
        <div className={`bank-wrap ${state.money < 0 ? 'debt' : ''}`}>
          <div className="bank">{formatMoney(state.money)}</div>
          <p className="net">Net {formatMoney(netWorth(state))}</p>
        </div>
      </header>

      {state.jailYears > 0 && (
        <p className="banner jail">Incarcerated · {state.jailYears} year{state.jailYears === 1 ? '' : 's'} left</p>
      )}
      {state.stats.health < 25 && state.jailYears <= 0 && (
        <p className="banner health">Health is low. A doctor would not be dramatic.</p>
      )}
      {state.ailments.length > 0 && (
        <p className="banner health">Living with {state.ailments.join(', ')}</p>
      )}
      {state.loan && (
        <p className="banner jail">Loan {formatMoney(state.loan.remaining)} · {formatMoney(state.loan.payment)}/year</p>
      )}

      {state.lastRecap && (
        <p className="banner recap">
          Age {state.lastRecap.age} · cash {state.lastRecap.moneyDelta >= 0 ? '+' : ''}
          {formatMoney(state.lastRecap.moneyDelta)}
          {state.lastRecap.gpa != null ? ` · GPA ${state.lastRecap.gpa.toFixed(1)}` : ''}
        </p>
      )}
      {state.lastUnlocks.length > 0 && (
        <div className="unlock-toast" role="status">
          {state.lastUnlocks.map((id) => (
            <p key={id}>🏅 {ribbonName(id)}</p>
          ))}
        </div>
      )}

      <div className="identity">
        <Portrait appearance={state.appearance} age={state.age} happiness={state.stats.happiness} />
        <div>
          <p className="age-line">Age {state.age}</p>
          <p className="role-line">{roleLine(state)}</p>
          <p className="trait-line">
            {TRAIT_INFO[state.trait].label}
            {hobbyLabel(state.hobby) ? ` · ${hobbyLabel(state.hobby)}` : ''}
            {clubLabel(state.club) ? ` · ${clubLabel(state.club)}` : ''}
            {state.flags.includes('license') ? ' · Licensed' : ''}
            {state.pet?.alive ? ` · ${state.pet.name}` : ''}
          </p>
        </div>
      </div>

      <div className="stats">
        <Stat label="Happiness" emoji="😊" value={state.stats.happiness} color="var(--happy)" />
        <Stat label="Health" emoji="❤️" value={state.stats.health} color="var(--health)" />
        <Stat label="Smarts" emoji="🧠" value={state.stats.smarts} color="var(--smarts)" />
        <Stat label="Looks" emoji="✨" value={state.stats.looks} color="var(--looks)" />
        {state.fame > 0 && <Stat label="Fame" emoji="⭐" value={state.fame} color="var(--gold)" />}
      </div>

      <ol className="feed">
        {state.log.length === 0 && (
          <li className="feed-item">
            <span className="feed-icon">✦</span>
            <div>
              <p className="feed-age">Age {state.age}</p>
              <p>Nothing written yet. Age a year and the story starts arguing with you.</p>
            </div>
          </li>
        )}
        {state.log.map((entry) => (
          <li key={entry.id} className={`feed-item ${entry.tone}`}>
            <span className="feed-icon">{entry.icon}</span>
            <div>
              <p className="feed-age">Age {entry.age}</p>
              <p>{entry.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <nav className="dock">
        <div className="dock-grid">
          <button type="button" onClick={() => setSheet('occupation')}>
            Occupation
          </button>
          <button type="button" onClick={() => setSheet('relationships')}>
            Relationships
          </button>
          <button type="button" onClick={() => setSheet('activities')}>
            Activities
          </button>
          <button type="button" onClick={() => setSheet('assets')}>
            Assets
          </button>
        </div>
        <button
          type="button"
          className="age-btn"
          disabled={Boolean(event) || state.dead}
          onClick={() => setState(ageUp(state))}
        >
          Age
          <span className="age-hint">Enter</span>
        </button>
        <button type="button" className="more-btn" onClick={() => setSheet('more')}>
          More
        </button>
      </nav>

      {event && (
        <div className="modal-backdrop">
          <div className="modal" role="dialog" aria-labelledby="event-title">
            <h2 id="event-title">{event.title}</h2>
            <p>{event.body}</p>
            <div className="choices">
              {event.choices.map((c, i) => (
                <button key={c.id} type="button" className="btn primary" onClick={() => setState(resolveChoice(state, c.id))}>
                  {c.label}
                  <span className="hint">{c.hint ? `${c.hint} · ${i + 1}` : `${i + 1}`}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {sheet && !event && (
        <div className="sheet-backdrop" onClick={() => { setSheet(null); setPerson(null) }}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <header>
              <h2>{person ? person.name : sheetTitle(sheet)}</h2>
              <button type="button" className="close" onClick={() => { setSheet(null); setPerson(null) }}>
                Close
              </button>
            </header>
            <div className="sheet-body">
              {person ? (
                <PersonActions person={person} state={state} onAct={doAct} />
              ) : (
                <SheetBody
                  sheet={sheet}
                  state={state}
                  onAct={doAct}
                  onPerson={(p) => setPerson(p)}
                  onNewLife={onNewLife}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function roleLine(state: GameState): string {
  if (state.jailYears > 0) return 'Incarcerated'
  if (state.job) {
    const hours =
      state.job &&
      (state.education.stage === 'school' || state.education.stage === 'university' || CAREERS.find((c) => c.id === state.job?.careerId)?.partTime)
        ? 'Part-time · '
        : ''
    return `${hours}${state.job.title} · ${state.job.company} · ${state.job.performance}%`
  }
  if (state.retired) return 'Retired'
  if (state.education.stage === 'university') {
    const major = majorLabel(state.education.major)
    return `University${major ? ` · ${major}` : ''} · GPA ${state.education.gpa.toFixed(1)}`
  }
  if (state.education.stage === 'school') return `Student · GPA ${state.education.gpa.toFixed(1)}`
  if (state.education.degree) return state.education.degree
  if (state.age < 5) return 'Infant'
  return 'Unemployed'
}

function sheetTitle(sheet: Sheet): string {
  switch (sheet) {
    case 'occupation':
      return 'Occupation'
    case 'relationships':
      return 'Relationships'
    case 'activities':
      return 'Activities'
    case 'assets':
      return 'Assets'
    case 'more':
      return 'More'
    default:
      return ''
  }
}

function Stat({ label, emoji, value, color }: { label: string; emoji: string; value: number; color: string }) {
  return (
    <div className="stat">
      <span>
        {emoji} {label}
      </span>
      <div className="bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
        <div className="fill" style={{ width: `${value}%`, background: color }} />
      </div>
      <strong>{value}</strong>
    </div>
  )
}

function Row({
  icon,
  title,
  meta,
  onClick,
  disabled,
}: {
  icon: string
  title: string
  meta?: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button type="button" className="row" onClick={onClick} disabled={disabled}>
      <span className="row-icon">{icon}</span>
      <span className="row-title">{title}</span>
      {meta ? <span className="row-meta">{meta}</span> : null}
    </button>
  )
}

function SheetBody({
  sheet,
  state,
  onAct,
  onPerson,
  onNewLife,
}: {
  sheet: Sheet
  state: GameState
  onAct: (name: ActName, extra?: { personId?: string; careerId?: string; assetId?: string; country?: string }) => void
  onPerson: (p: Person) => void
  onNewLife: () => void
}) {
  if (sheet === 'occupation') {
    const jobs = availableCareers(state)
    return (
      <>
        {(state.education.stage === 'school' || state.education.stage === 'university') && (
          <>
            <Row icon="📚" title="Study" meta="Smarts up" onClick={() => onAct('study')} />
            {state.age >= 10 && (
              <Row
                icon="🏫"
                title={state.club ? clubLabel(state.club) ?? 'Club' : 'Join a club'}
                meta={state.club ? `Practice · ${state.clubYears} yr` : 'After the bell'}
                onClick={() => onAct(state.club ? 'practiceClub' : 'joinClub')}
              />
            )}
            {state.club && state.age >= 10 && (
              <Row icon="🔄" title="Switch club" onClick={() => onAct('joinClub')} />
            )}
            <Row icon="🚪" title="Drop out" onClick={() => onAct('dropOut')} />
          </>
        )}
        {state.age >= 18 && state.education.stage !== 'university' && !state.education.degree && state.education.stage !== 'dropped' && (
          <Row icon="🎓" title="Enroll in university" onClick={() => onAct('enrollUni')} />
        )}
        {state.job && (
          <>
            <Row icon="💪" title="Work hard" meta="Performance" onClick={() => onAct('workHard')} />
            <Row icon="😌" title="Slack off" onClick={() => onAct('slack')} />
            <Row icon="💰" title="Ask for a raise" onClick={() => onAct('askRaise')} />
            <Row icon="🚪" title="Quit" onClick={() => onAct('quitJob')} />
            {state.age >= 55 && <Row icon="🌅" title="Retire" onClick={() => onAct('retire')} />}
          </>
        )}
        {!state.retired && state.age >= 13 && (
          <>
            <p className="sheet-note">Freelance</p>
            <Row icon="💵" title="Pick up a gig" meta="Up to 3 a year" onClick={() => onAct('gig')} />
            <p className="sheet-note">{state.job ? 'Switch jobs' : 'Part-time'}</p>
            {jobs
              .filter((c) => c.partTime && c.id !== state.job?.careerId)
              .map((c) => (
                <Row
                  key={c.id}
                  icon="🕒"
                  title={c.title}
                  meta={formatMoney(c.salary)}
                  onClick={() => onAct('applyJob', { careerId: c.id })}
                />
              ))}
            {state.age >= 16 && (
              <>
                <p className="sheet-note">Jobs</p>
                {jobs
                  .filter((c) => !c.partTime && c.id !== state.job?.careerId)
                  .map((c) => (
                    <Row
                      key={c.id}
                      icon="💼"
                      title={c.title}
                      meta={
                        state.education.stage === 'school' || state.education.stage === 'university'
                          ? `${formatMoney(Math.round(c.salary * 0.45))} part-time`
                          : formatMoney(c.salary)
                      }
                      onClick={() => onAct('applyJob', { careerId: c.id })}
                    />
                  ))}
              </>
            )}
            {jobs.filter((c) => c.id !== state.job?.careerId).length === 0 && (
              <p className="sheet-note">Nothing fits you yet. Raise your stats or finish school.</p>
            )}
          </>
        )}
        {state.age < 13 && state.education.stage === 'none' && (
          <p className="sheet-note">You are a bit young for a résumé. Age up.</p>
        )}
      </>
    )
  }

  if (sheet === 'relationships') {
    const people = state.people.filter((p) => p.alive)
    return (
      <>
        {state.age >= 18 && !state.people.some((p) => p.relation === 'partner' && p.alive) && state.jailYears <= 0 && (
          <Row icon="❤️" title="Find a date" onClick={() => onAct('findDate')} />
        )}
        {state.pet?.alive && (
          <Row icon="🐾" title={`Walk ${state.pet.name}`} meta={`${state.pet.kind} · ${state.pet.age}`} onClick={() => onAct('walkPet')} />
        )}
        {people.map((p) => (
          <Row
            key={p.id}
            icon={iconFor(p.relation)}
            title={p.name}
            meta={`${relationLabel(p.relation)} · ${p.age}${p.job ? ` · ${p.job}` : ''}${state.heirId === p.id ? ' · heir' : ''} · ${p.closeness}%`}
            onClick={() => onPerson(p)}
          />
        ))}
        {people.length === 0 && <p className="sheet-note">Nobody left on the list. That is a lonely kind of quiet.</p>}
      </>
    )
  }

  if (sheet === 'activities') {
    return (
      <>
        {state.age >= 8 && (
          <Row
            icon="🎯"
            title={state.hobby ? hobbyLabel(state.hobby) ?? 'Hobby' : 'Pick a hobby'}
            meta={state.hobby ? `Practice · ${state.hobbyYears} yr` : 'Not a job'}
            onClick={() => onAct(state.hobby ? 'practiceHobby' : 'pickHobby')}
          />
        )}
        {state.hobby && state.age >= 8 && (
          <Row icon="🔄" title="Switch hobby" onClick={() => onAct('pickHobby')} />
        )}
        <Row icon="💪" title="Gym" meta="Health, looks" onClick={() => onAct('gym')} />
        <Row icon="📚" title="Library" meta="Smarts" onClick={() => onAct('library')} />
        {state.age >= 18 && <Row icon="🎉" title="Go out" onClick={() => onAct('party')} />}
        <Row icon="✈️" title="Vacation" meta="$1,800" onClick={() => onAct('vacation')} />
        <Row icon="🩺" title="Doctor" meta="Health" onClick={() => onAct('doctor')} />
        {state.age >= 14 && <Row icon="🛋️" title="Therapist" meta="Happiness" onClick={() => onAct('therapist')} />}
        <Row icon="💛" title="Volunteer" meta="Karma" onClick={() => onAct('volunteer')} />
        {state.age >= 18 && <Row icon="🎲" title="Casino" meta="$100" onClick={() => onAct('casino')} />}
        {state.age >= 18 && <Row icon="🎟️" title="Lottery ticket" meta="$10" onClick={() => onAct('lottery')} />}
        {state.age >= 13 && <Row icon="📱" title="Post online" meta="Fame" onClick={() => onAct('social')} />}
        {state.age >= 10 && <Row icon="🐾" title="Adopt a pet" meta="$220" onClick={() => onAct('adoptPet')} />}
        {state.age >= 16 && !state.flags.includes('license') && (
          <Row icon="🚗" title="Take a driving test" meta="$75" onClick={() => onAct('drivingTest')} />
        )}
        {state.age >= 18 && <Row icon="✨" title="Cosmetic work" meta="$8,500" onClick={() => onAct('surgery')} />}
        {state.age >= 14 && (
          <>
            <p className="sheet-note">Trouble</p>
            <Row icon="🥷" title="Shoplift" meta="Karma down" onClick={() => onAct('shoplift')} />
            {state.age >= 15 && <Row icon="🎨" title="Tag a wall" meta="Fame, maybe" onClick={() => onAct('graffiti')} />}
            {state.age >= 16 && <Row icon="🚗" title="Joyride" meta="Needs a license" onClick={() => onAct('joyride')} />}
            <Row icon="🧹" title="Community service" meta="Karma up" onClick={() => onAct('communityService')} />
          </>
        )}
      </>
    )
  }

  if (sheet === 'assets') {
    return (
      <>
        <p className="sheet-note">Net worth {formatMoney(netWorth(state))}</p>
        {state.age >= 18 && <Row icon="🏦" title="Take a loan" meta="$8,000" onClick={() => onAct('borrow')} />}
        {state.assets.map((a) => (
          <div key={a.id}>
            <Row
              icon="🏷️"
              title={a.rented ? `${a.name} (rented)` : a.name}
              meta={`Sell ${formatMoney(Math.round(a.value * 0.72))}`}
              onClick={() => onAct('sellAsset', { assetId: a.id })}
            />
            {a.kind === 'house' && state.age >= 18 && (
              <Row
                icon="🔑"
                title={a.rented ? `Stop renting ${a.name}` : `Rent out ${a.name}`}
                meta={a.rented ? `${formatMoney(Math.round(a.value * 0.07))}/yr` : '7% a year'}
                onClick={() => onAct(a.rented ? 'stopRent' : 'rentOut', { assetId: a.id })}
              />
            )}
          </div>
        ))}
        <p className="sheet-note">Buy</p>
        {SHOP.map((item) => (
          <Row
            key={item.id}
            icon={item.kind === 'house' ? '🏡' : item.kind === 'car' ? '🚗' : '🛒'}
            title={item.name}
            meta={formatMoney(item.value)}
            onClick={() => onAct('buyAsset', { assetId: item.id })}
          />
        ))}
      </>
    )
  }

  return (
    <>
      <p className="sheet-note">Karma {state.karma} · Fame {state.fame} · Record {state.criminalRecord}</p>
      {state.heirId && (
        <p className="sheet-note">Will: {state.people.find((p) => p.id === state.heirId)?.name ?? 'someone named'}</p>
      )}
      {state.criminalRecord > 0 && state.age >= 18 && (
        <Row icon="⚖️" title="Hire a lawyer" meta="$3,200" onClick={() => onAct('lawyer')} />
      )}
      <p className="sheet-note">
        {state.education.degree ?? state.education.stage}
        {state.education.major ? ` · ${majorLabel(state.education.major)}` : ''}{' '}
        {state.education.stage === 'school' || state.education.stage === 'university' ? `· GPA ${state.education.gpa.toFixed(1)}` : ''}
      </p>
      <p className="sheet-note">Résumé</p>
      {resumeLines(state).map((line) => (
        <p key={line} className="ribbon-line">
          {line}
        </p>
      ))}
      <p className="sheet-note">Ribbons</p>
      {state.ribbons.length === 0 && <p className="sheet-note">None yet. Live louder.</p>}
      {RIBBONS.filter((r) => state.ribbons.includes(r.id)).map((r) => (
        <p key={r.id} className="ribbon-line">
          🏅 {r.name}
        </p>
      ))}
      {state.age >= 18 && (
        <>
          <p className="sheet-note">Emigrate · $4,500</p>
          {countries()
            .filter((c) => c !== state.country)
            .map((c) => (
              <Row key={c} icon="✈️" title={c} onClick={() => onAct('emigrate', { country: c })} />
            ))}
        </>
      )}
      <Row
        icon="👶"
        title="Start a new life"
        onClick={() => {
          if (window.confirm('Abandon this life? The save will be cleared.')) onNewLife()
        }}
      />
    </>
  )
}

function PersonActions({
  person,
  state,
  onAct,
}: {
  person: Person
  state: GameState
  onAct: (name: ActName, extra?: { personId?: string }) => void
}) {
  const dating = person.relation === 'partner'
  const canRomance = state.age >= 18 && person.age >= 18 && person.relation !== 'parent' && person.relation !== 'child' && person.relation !== 'sibling'
  return (
    <>
      <p className="sheet-note">
        {relationLabel(person.relation)} · age {person.age} · closeness {person.closeness}%
        {person.job ? ` · ${person.job}` : ''}
      </p>
      <Row icon="☕" title="Spend time" onClick={() => onAct('spendTime', { personId: person.id })} />
      <Row icon="✨" title="Compliment" onClick={() => onAct('compliment', { personId: person.id })} />
      <Row icon="🎁" title="Give a gift" meta="$60" onClick={() => onAct('gift', { personId: person.id })} />
      <Row icon="💢" title="Argue" onClick={() => onAct('argue', { personId: person.id })} />
      {person.relation === 'parent' && (
        <Row icon="💸" title="Ask for money" onClick={() => onAct('askMoney', { personId: person.id })} />
      )}
      {canRomance && !dating && !state.people.some((p) => p.relation === 'partner' && p.alive) && (
        <Row icon="❤️" title="Ask out" onClick={() => onAct('askOut', { personId: person.id })} />
      )}
      {person.relation === 'child' && person.alive && state.age >= 18 && (
        <Row
          icon="📜"
          title={state.heirId === person.id ? 'Named in your will' : 'Name as heir'}
          onClick={() => onAct('nameHeir', { personId: person.id })}
        />
      )}
      {dating && state.age >= 18 && person.age >= 18 && (
        <>
          <Row icon="🕯️" title="Date night" meta="$90" onClick={() => onAct('dateNight', { personId: person.id })} />
          {!state.married && !state.flags.includes('engaged') && (
            <Row icon="💍" title="Propose" meta="$800" onClick={() => onAct('propose', { personId: person.id })} />
          )}
          {state.flags.includes('engaged') && !state.married && (
            <Row icon="💒" title="Have the wedding" onClick={() => onAct('wedding', { personId: person.id })} />
          )}
          <Row icon="📜" title={state.heirId === person.id ? 'Named in your will' : 'Name as heir'} onClick={() => onAct('nameHeir', { personId: person.id })} />
          <Row icon="👶" title="Have a child" onClick={() => onAct('haveChild', { personId: person.id })} />
          <Row icon="💔" title="Break up" onClick={() => onAct('breakup', { personId: person.id })} />
        </>
      )}
    </>
  )
}

function iconFor(relation: Person['relation']): string {
  switch (relation) {
    case 'parent':
      return '👪'
    case 'sibling':
      return '🧑'
    case 'partner':
      return '❤️'
    case 'child':
      return '👶'
    case 'friend':
      return '🤝'
    case 'ex':
      return '💔'
    default:
      return '•'
  }
}
