import { ailmentById } from './conditions'
import { CAREERS, SHOP, careerAligned, meetsCareer, type Career } from './careers'
import { collectYearEvents, makeFriend } from './events'
import { gigPicker } from './gigs'
import { degreeFor, majorLabel, majorPicker } from './education'
import { hobbyLabel, hobbyPicker, hobbyYearly } from './hobbies'
import { applyNpcYear } from './npcs'
import { clubLabel, clubPicker, clubYearly } from './school'
import { archiveLife } from './graveyard'
import {
  firstName,
  HAIRS,
  JOB_TITLES_PARENT,
  lastName,
  PLACES,
  randomGender,
  SKINS,
} from './names'
import { unlockRibbons } from './ribbons'
import { persist } from './storage'
import { applyTraitStats, rollTrait } from './traits'
import type {
  Appearance,
  Education,
  Effect,
  GameState,
  Gender,
  Job,
  Person,
  Pet,
  QueuedEvent,
  Stats,
  Wealth,
} from './types'
import {
  actionCount,
  bumpAction,
  chance,
  clamp,
  deathRisk,
  formatMoney,
  fullName,
  logEntry,
  notice,
  pick,
  randInt,
  uid,
} from './util'

export interface NewLifeOptions {
  firstName?: string
  lastName?: string
  gender?: Gender
  country?: string
}

function commit(state: GameState): GameState {
  const next = unlockRibbons(state)
  if (next.dead) archiveLife(next)
  persist(next)
  return next
}

export function calendarYear(state: GameState): number {
  return state.yearBorn + state.age
}

function emptyStats(): Stats {
  return {
    happiness: randInt(48, 82),
    health: randInt(58, 92),
    smarts: randInt(28, 78),
    looks: randInt(32, 84),
  }
}

function appearance(): Appearance {
  return {
    skin: pick(SKINS),
    hair: pick(HAIRS),
    hairLong: chance(0.45),
  }
}

function parentFor(wealth: Wealth, last: string, relationAge: number): Person {
  const gender = chance(0.5) ? 'female' : 'male'
  return {
    id: uid(),
    name: `${firstName(gender)} ${last}`,
    gender,
    age: relationAge,
    relation: 'parent',
    closeness: randInt(55, 90),
    alive: true,
    job: pick(JOB_TITLES_PARENT[wealth]),
  }
}

export function createLife(opts: NewLifeOptions = {}): GameState {
  const gender = opts.gender ?? randomGender()
  const place =
    PLACES.find((p) => p.country === opts.country) ?? pick(PLACES)
  const first = opts.firstName?.trim() || firstName(gender)
  const last = opts.lastName?.trim() || lastName()
  const wealth = pick<Wealth>(['struggling', 'comfortable', 'comfortable', 'wealthy'])
  const parentAge = randInt(24, 42)
  const people: Person[] = [
    parentFor(wealth, last, parentAge),
    parentFor(wealth, last, parentAge + randInt(-3, 4)),
  ]
  if (chance(0.42)) {
    const g = randomGender()
    people.push({
      id: uid(),
      name: `${firstName(g)} ${last}`,
      gender: g,
      age: randInt(0, 6),
      relation: 'sibling',
      closeness: randInt(40, 80),
      alive: true,
    })
  }
  if (chance(0.18)) {
    const g = randomGender()
    people.push({
      id: uid(),
      name: `${firstName(g)} ${last}`,
      gender: g,
      age: randInt(1, 10),
      relation: 'sibling',
      closeness: randInt(35, 75),
      alive: true,
    })
  }

  const stats = emptyStats()
  if (wealth === 'wealthy') {
    stats.looks = clamp(stats.looks + 8)
    stats.happiness = clamp(stats.happiness + 6)
  }
  if (wealth === 'struggling') {
    stats.happiness = clamp(stats.happiness - 8)
    stats.health = clamp(stats.health - 4)
  }

  const education: Education = { stage: 'none', yearsDone: 0, gpa: 2.8 + Math.random() * 0.6 }
  const yearBorn = new Date().getFullYear()
  const trait = rollTrait()

  const state: GameState = {
    id: uid(),
    saveVersion: 8,
    firstName: first,
    lastName: last,
    gender,
    country: place.country,
    city: place.city,
    age: 0,
    yearBorn,
    stats: applyTraitStats(stats, trait),
    karma: 50,
    money: 0,
    fame: 0,
    wealth,
    education,
    job: null,
    retired: false,
    married: false,
    people,
    assets: [],
    log: [
      logEntry(
        0,
        `You were born in ${place.city}, ${place.country}. Your parents named you ${first} ${last}.`,
        'special',
        '👶',
      ),
    ],
    queue: [],
    dead: false,
    appearance: appearance(),
    criminalRecord: 0,
    flags: [],
    yearActions: {},
    trait,
    pet: null,
    jailYears: 0,
    ribbons: [],
    lastUnlocks: [],
    ailments: [],
    loan: null,
    hobby: null,
    hobbyYears: 0,
    club: null,
    clubYears: 0,
    lastRecap: null,
    heirId: null,
  }

  const parentJobs = people
    .filter((p) => p.relation === 'parent')
    .map((p) => p.job)
    .filter(Boolean)
    .join(' and ')
  if (parentJobs) {
    state.log.push(
      logEntry(0, `Your family is ${wealth}. Parents work as ${parentJobs}.`, 'neutral', '🏠'),
    )
  }
  if (trait !== 'ordinary') {
    state.log.push(logEntry(0, `A trait declared itself: ${trait}.`, 'special', '✨'))
  }

  return commit(state)
}

function applyStat(stats: Stats, delta: Partial<Stats> | undefined): Stats {
  if (!delta) return stats
  return {
    happiness: clamp(stats.happiness + (delta.happiness ?? 0)),
    health: clamp(stats.health + (delta.health ?? 0)),
    smarts: clamp(stats.smarts + (delta.smarts ?? 0)),
    looks: clamp(stats.looks + (delta.looks ?? 0)),
  }
}

function pushLog(state: GameState, effect: Effect): GameState {
  if (!effect.log) return state
  return {
    ...state,
    log: [
      logEntry(state.age, effect.log, effect.logTone ?? 'neutral', effect.logIcon ?? '•'),
      ...state.log,
    ].slice(0, 200),
  }
}

function partner(state: GameState): Person | undefined {
  return state.people.find((p) => p.relation === 'partner' && p.alive)
}

export function applyEffects(state: GameState, effects: Effect[]): GameState {
  let next = state
  for (const effect of effects) {
    next = applyEffect(next, effect)
    if (next.dead) break
  }
  return next
}

function applyEffect(state: GameState, effect: Effect): GameState {
  let next: GameState = {
    ...state,
    stats: applyStat(state.stats, effect.stats),
    money: Math.round(state.money + (effect.money ?? 0)),
    karma: clamp(state.karma + (effect.karma ?? 0)),
    fame: clamp(state.fame + (effect.fame ?? 0), 0, 100),
    criminalRecord: Math.max(0, state.criminalRecord + (effect.criminal ?? 0)),
  }
  next = pushLog(next, effect)

  if (effect.milestone && !next.flags.includes(effect.milestone)) {
    next = { ...next, flags: [...next.flags, effect.milestone] }
  }
  if (effect.retired) next = { ...next, retired: true }
  if (typeof effect.married === 'boolean') next = { ...next, married: effect.married }
  if (effect.educationStage) {
    next = { ...next, education: { ...next.education, stage: effect.educationStage } }
  }
  if (effect.degree) {
    next = { ...next, education: { ...next.education, degree: effect.degree, stage: 'graduated' } }
  }
  if (effect.job === 'quit') {
    next = { ...next, job: null }
  } else if (effect.job) {
    next = { ...next, job: effect.job, flags: next.flags.includes('hadJob') ? next.flags : [...next.flags, 'hadJob'] }
  }
  if (effect.performance && next.job) {
    next = {
      ...next,
      job: {
        ...next.job,
        performance: clamp(next.job.performance + effect.performance),
      },
    }
  }
  if (effect.jail) {
    next = {
      ...next,
      jailYears: next.jailYears + effect.jail,
      job: null,
      log: [
        logEntry(next.age, `You were sentenced to ${effect.jail} year${effect.jail === 1 ? '' : 's'} inside.`, 'bad', '🔒'),
        ...next.log,
      ],
    }
  }
  if (effect.major) {
    next = { ...next, education: { ...next.education, major: effect.major } }
  }
  if (effect.touch) {
    next = bumpAction(next, `time:${effect.touch}`)
  }
  if (effect.ailment && !next.ailments.includes(effect.ailment)) {
    const ail = ailmentById(effect.ailment)
    next = {
      ...next,
      ailments: [...next.ailments, effect.ailment],
      log: [
        logEntry(next.age, ail ? `You developed ${ail.label.toLowerCase()}.` : 'You developed a lingering condition.', 'bad', '🩺'),
        ...next.log,
      ],
    }
  }
  if (effect.loan) {
    next = {
      ...next,
      loan: { remaining: effect.loan, payment: Math.max(800, Math.round(effect.loan / 5)) },
      money: next.money + effect.loan,
      log: [logEntry(next.age, `You took out a loan for ${formatMoney(effect.loan)}.`, 'neutral', '🏦'), ...next.log],
    }
  }
  if (effect.hobby) {
    next = { ...next, hobby: effect.hobby, hobbyYears: 0 }
  }
  if (effect.club) {
    next = { ...next, club: effect.club, clubYears: 0 }
  }
  if (effect.addPerson) {
    next = { ...next, people: [...next.people, { ...effect.addPerson, id: uid() }] }
  }
  if (effect.person) {
    next = {
      ...next,
      people: next.people.map((p) => {
        if (p.id !== effect.person!.id) return p
        return {
          ...p,
          closeness: clamp(p.closeness + (effect.person!.closeness ?? 0)),
          alive: effect.person!.alive ?? p.alive,
        }
      }),
    }
  }
  if (effect.assetAdd) {
    next = { ...next, assets: [...next.assets, { ...effect.assetAdd, id: uid() }] }
  }
  if (effect.assetRemove) {
    next = { ...next, assets: next.assets.filter((a) => a.id !== effect.assetRemove) }
  }
  if (effect.assetPatch) {
    next = {
      ...next,
      assets: next.assets.map((a) => {
        if (a.id !== effect.assetPatch!.id) return a
        return {
          ...a,
          value: effect.assetPatch!.value ?? a.value,
          rented: effect.assetPatch!.rented ?? a.rented,
        }
      }),
    }
  }
  if (effect.deathCause) {
    next = { ...next, dead: true, deathCause: effect.deathCause, queue: [] }
  }

  switch (effect.special) {
    case 'startSchool':
      next = { ...next, education: { ...next.education, stage: 'school', yearsDone: 0 } }
      break
    case 'graduateSchool':
      if (next.education.stage === 'school') {
        next = { ...next, education: { ...next.education, stage: 'graduated', yearsDone: 12 } }
      }
      break
    case 'startUni':
      next = { ...next, education: { ...next.education, stage: 'university', yearsDone: 0 } }
      if (!next.education.major) {
        next = { ...next, queue: [...next.queue, majorPicker()] }
      }
      break
    case 'graduateUni':
      next = {
        ...next,
        education: { ...next.education, stage: 'graduated', degree: next.education.degree ?? 'Bachelor of Arts', yearsDone: 4 },
      }
      break
    case 'moveOut': {
      const gift =
        next.wealth === 'wealthy' ? randInt(18000, 42000) : next.wealth === 'comfortable' ? randInt(2500, 7000) : randInt(400, 1200)
      next = { ...next, money: next.money + gift, flags: [...next.flags, 'movedOut'] }
      next = {
        ...next,
        log: [
          logEntry(next.age, `You moved out with ${formatMoney(gift)} to your name.`, 'special', '🏠'),
          ...next.log,
        ],
      }
      break
    }
    case 'newFriend': {
      const friend = makeFriend(clamp(next.age + randInt(-4, 4), 6, 90))
      next = applyEffect(next, { addPerson: friend, log: `You became friends with ${friend.name}.`, logTone: 'good', logIcon: '🤝' })
      break
    }
    case 'breakup': {
      const p = partner(next)
      if (p) {
        next = {
          ...next,
          flags: next.flags.filter((f) => f !== 'engaged'),
          married: false,
          people: next.people.map((person) =>
            person.id === p.id ? { ...person, relation: 'ex' as const, closeness: clamp(person.closeness - 20) } : person,
          ),
          stats: applyStat(next.stats, { happiness: -12 }),
          log: [logEntry(next.age, `You and ${p.name} broke up.`, 'bad', '💔'), ...next.log],
        }
      }
      break
    }
    case 'marry': {
      const p = partner(next)
      if (p) {
        next = {
          ...next,
          married: true,
          flags: [...next.flags.filter((f) => f !== 'engaged'), 'married'],
          stats: applyStat(next.stats, { happiness: 16 }),
          log: [logEntry(next.age, `You married ${p.name}.`, 'special', '💍'), ...next.log],
        }
      }
      break
    }
    case 'haveChild': {
      const g = randomGender()
      const childName = `${firstName(g)} ${next.lastName}`
      const child: Omit<Person, 'id'> = {
        name: childName,
        gender: g,
        age: 0,
        relation: 'child',
        closeness: randInt(70, 95),
        alive: true,
      }
      next = {
        ...next,
        money: next.money - 800,
        stats: applyStat(next.stats, { happiness: 14, health: -8 }),
        people: [...next.people, { ...child, id: uid() }],
        log: [logEntry(next.age, `${childName} was born.`, 'special', '👶'), ...next.log],
      }
      break
    }
    case 'addPet': {
      if (!next.pet?.alive) {
        const kind = (['cat', 'dog', 'bird'] as const)[randInt(0, 2)]!
        const pet: Pet = {
          id: uid(),
          name: pick(['Miso', 'Soot', 'Bean', 'Luna', 'Toast', 'Pip', 'Nori', 'Juniper']),
          kind,
          age: randInt(0, 3),
          alive: true,
        }
        next = {
          ...next,
          pet,
          log: [logEntry(next.age, `${pet.name} the ${pet.kind} joined your life.`, 'good', '🐾'), ...next.log],
        }
      }
      break
    }
    default:
      break
  }

  if (next.stats.health <= 0 && !next.dead) {
    next = { ...next, dead: true, deathCause: 'poor health', queue: [] }
  }
  return next
}

function yearlyJobAndSchool(state: GameState): GameState {
  let next = state

  if (next.jailYears > 0) {
    next = {
      ...next,
      money: next.money + 900,
      stats: applyStat(next.stats, { happiness: -6, health: -2 }),
      log: [logEntry(next.age, 'Another year counted in fluorescent light.', 'bad', '🔒'), ...next.log],
    }
  } else if (next.job && !next.retired) {
    const job = next.job
    const pay = yearlySalary({ ...next, job })
    const updatedJob = {
      ...job,
      years: job.years + 1,
      performance: clamp(job.performance + randInt(-6, 4)),
    }
    next = {
      ...next,
      money: next.money + pay,
      job: updatedJob,
      log: [logEntry(next.age, `You earned ${formatMoney(pay)} as a ${job.title}.`, 'neutral', '💰'), ...next.log],
    }
    if (updatedJob.performance < 22 && chance(0.35)) {
      next = {
        ...next,
        job: null,
        stats: applyStat(next.stats, { happiness: -10 }),
        log: [logEntry(next.age, 'You were fired.', 'bad', '💼'), ...next.log],
      }
    } else if (updatedJob.performance > 78 && updatedJob.years % 4 === 0) {
      const bump = Math.round(updatedJob.salary * 0.12)
      const promoted = { ...updatedJob, salary: updatedJob.salary + bump, title: promoteTitle(updatedJob.title) }
      next = {
        ...next,
        job: promoted,
        stats: applyStat(next.stats, { happiness: 8 }),
        log: [logEntry(next.age, `You were promoted. New salary: ${formatMoney(promoted.salary)}.`, 'good', '📈'), ...next.log],
      }
    }
  }

  if (next.education.stage === 'school' && next.age >= 5 && next.age < 18) {
    const drift = (next.stats.smarts - 50) / 90 + (actionCount(state, 'study') > 0 ? 0.18 : 0) + (Math.random() - 0.45) * 0.2 - (next.job ? 0.08 : 0)
    const gpa = Math.max(0.7, Math.min(4.0, next.education.gpa + drift))
    next = { ...next, education: { ...next.education, gpa, yearsDone: next.education.yearsDone + 1 } }
  }

  if (next.education.stage === 'university') {
    const tuition = next.wealth === 'wealthy' ? 4000 : 14000
    const drift = (next.stats.smarts - 45) / 80 + (actionCount(state, 'study') > 0 ? 0.2 : -0.05) - (next.job ? 0.08 : 0)
    const gpa = Math.max(0.7, Math.min(4.0, next.education.gpa + drift))
    next = {
      ...next,
      money: next.money - tuition,
      education: { ...next.education, gpa, yearsDone: next.education.yearsDone + 1 },
    }
    if (next.education.yearsDone >= 4) {
      const degree = degreeFor(next.education.major)
      next = {
        ...next,
        education: { ...next.education, stage: 'graduated', yearsDone: 4, gpa, degree },
        stats: applyStat(next.stats, { smarts: 10, happiness: 8 }),
        log: [logEntry(next.age, `You graduated university with a ${degree}.`, 'special', '🎓'), ...next.log],
      }
    }
  }

  if (!next.job && next.age >= 18 && !next.retired && next.education.stage !== 'university' && next.jailYears <= 0) {
    next = { ...next, stats: applyStat(next.stats, { happiness: -3 }) }
  }

  if (next.flags.includes('movedOut') && next.age >= 18 && next.jailYears <= 0 && next.education.stage !== 'university') {
    const kids = next.people.filter((p) => p.relation === 'child' && p.alive && p.age < 18).length
    const housing = next.assets.some((a) => a.kind === 'house' && !a.rented) ? 2400 : 7200
    const living = 3600 + kids * 1400
    next = { ...next, money: next.money - housing - living }
  }

  const rentals = next.assets.filter((a) => a.kind === 'house' && a.rented)
  if (rentals.length > 0) {
    const income = rentals.reduce((sum, a) => sum + Math.round(a.value * 0.07), 0)
    next = {
      ...next,
      money: next.money + income,
      log: [
        logEntry(next.age, `Tenants paid ${formatMoney(income)} in rent.`, 'good', '🏡'),
        ...next.log,
      ],
    }
  }

  if (next.money > 0) {
    next = { ...next, money: next.money + Math.round(next.money * (next.trait === 'lucky' ? 0.03 : 0.015)) }
  } else if (next.money < 0) {
    next = { ...next, money: next.money + Math.round(next.money * 0.04) }
  }

  if (next.trait === 'lucky' && chance(0.08)) {
    const found = randInt(40, 380)
    next = {
      ...next,
      money: next.money + found,
      log: [logEntry(next.age, `Luck left ${formatMoney(found)} in your path.`, 'good', '🍀'), ...next.log],
    }
  }

  for (const id of next.ailments) {
    const ail = ailmentById(id)
    if (ail) {
      next = { ...next, stats: applyStat(next.stats, { health: ail.health, happiness: ail.happiness }) }
    }
  }

  if (next.loan && next.loan.remaining > 0 && next.jailYears <= 0) {
    const pay = Math.min(next.loan.payment, next.loan.remaining)
    const remaining = next.loan.remaining - pay
    next = {
      ...next,
      money: next.money - pay,
      loan: remaining <= 0 ? null : { ...next.loan, remaining },
      log: [
        logEntry(next.age, remaining <= 0 ? 'You paid off your loan.' : `You paid ${formatMoney(pay)} toward your loan.`, remaining <= 0 ? 'good' : 'neutral', '🏦'),
        ...next.log,
      ],
    }
  }

  return next
}

function promoteTitle(title: string): string {
  if (title.startsWith('Senior ')) return `Lead ${title.replace('Senior ', '')}`
  if (title.startsWith('Lead ') || title.startsWith('Head ')) return title
  if (title.startsWith('Junior ')) return title.replace('Junior ', '')
  return `Senior ${title}`
}

function agePeople(state: GameState): GameState {
  let next: GameState = {
    ...state,
    people: state.people.map((p) => (p.alive ? { ...p, age: p.age + 1 } : p)),
  }
  const kidLogs = next.people
    .filter((p) => p.alive && p.relation === 'child' && (p.age === 5 || p.age === 18))
    .map((p) =>
      logEntry(
        next.age,
        p.age === 5 ? `${p.name} started school.` : `${p.name} turned eighteen.`,
        'special',
        p.age === 5 ? '🏫' : '🎓',
      ),
    )
  if (kidLogs.length) {
    next = { ...next, log: [...kidLogs, ...next.log] }
  }
  const extras: QueuedEvent[] = []

  next = {
    ...next,
    people: next.people.map((p) => {
      if (!p.alive) return p
      if (p.relation === 'child' && p.age < 18) return p
      const risk = deathRisk(p.age) * (p.relation === 'parent' ? 1 : 0.7)
      if (!chance(risk)) return p
      extras.push(
        notice(
          'A quieter house',
          `${p.name}, your ${p.relation}, has died.`,
          [
            {
              stats: { happiness: p.relation === 'partner' ? -22 : p.relation === 'parent' ? -16 : -8 },
              log: `${p.name} died at ${p.age}.`,
              logTone: 'bad',
              logIcon: '🕯️',
            },
          ],
        ),
      )
      if (p.relation === 'parent') {
        const inherit =
          next.wealth === 'wealthy' ? randInt(40000, 180000) : next.wealth === 'comfortable' ? randInt(4000, 28000) : randInt(0, 2500)
        extras.at(-1)!.choices[0]!.effects.push({
          money: inherit,
          log: `You inherited ${formatMoney(inherit)}.`,
          logTone: 'neutral',
          logIcon: '💰',
        })
      }
      if (p.relation === 'partner') {
        extras.at(-1)!.choices[0]!.effects.push({ married: false })
        return { ...p, alive: false, relation: 'ex' as const }
      }
      return { ...p, alive: false }
    }),
  }

  next = { ...next, queue: [...next.queue, ...extras] }
  return next
}

function applyClubYear(state: GameState): GameState {
  const enrolled = state.education.stage === 'school' || state.education.stage === 'university'
  if (!state.club || !enrolled || state.jailYears > 0) return state
  const boost = clubYearly(state.club)
  return {
    ...state,
    clubYears: state.clubYears + 1,
    fame: clamp(state.fame + (boost.fame ?? 0), 0, 100),
    stats: applyStat(state.stats, {
      happiness: boost.happiness,
      health: boost.health,
      smarts: boost.smarts,
      looks: boost.looks,
    }),
  }
}

function applyHobbyYear(state: GameState): GameState {
  if (!state.hobby || state.jailYears > 0) return state
  const boost = hobbyYearly(state.hobby)
  return {
    ...state,
    hobbyYears: state.hobbyYears + 1,
    fame: clamp(state.fame + (boost.fame ?? 0), 0, 100),
    stats: applyStat(state.stats, {
      happiness: boost.happiness,
      health: boost.health,
      smarts: boost.smarts,
      looks: boost.looks,
    }),
  }
}

function agingBody(state: GameState): GameState {
  let happiness = 0
  let health = 0
  let looks = 0
  if (state.age > 30) looks -= 1
  if (state.age > 50) {
    health -= 2
    looks -= 1
  }
  if (state.age > 70) health -= 3
  if (state.age > 85) health -= 4
  if (state.assets.some((a) => a.kind === 'house' && !a.rented)) happiness += 1
  if (partner(state)) happiness += 1
  if (state.pet?.alive) happiness += 2
  return { ...state, stats: applyStat(state.stats, { happiness, health, looks }) }
}

function agePet(state: GameState): GameState {
  if (!state.pet?.alive) return state
  const pet = { ...state.pet, age: state.pet.age + 1 }
  if (pet.age >= 13 && chance(0.1 + pet.age / 70)) {
    return {
      ...state,
      pet: { ...pet, alive: false },
      stats: applyStat(state.stats, { happiness: -14 }),
      log: [logEntry(state.age, `${pet.name} died. The house is the wrong kind of quiet.`, 'bad', '🐾'), ...state.log],
    }
  }
  return { ...state, pet }
}

function playerDeathCheck(state: GameState): GameState {
  if (state.dead) return state
  if (state.stats.health <= 0) {
    return { ...state, dead: true, deathCause: 'poor health', queue: [] }
  }
  if (state.age < 18) return state
  const risk =
    deathRisk(state.age) + (state.stats.health < 12 ? 0.035 : state.stats.health < 22 ? 0.012 : 0)
  if (chance(risk)) {
    const cause =
      state.age >= 90
        ? 'old age'
        : state.stats.health < 30
          ? 'illness'
          : pick(['a heart attack', 'natural causes', 'complications in hospital'])
    return { ...state, dead: true, deathCause: cause, queue: [] }
  }
  return state
}

function driftBonds(state: GameState, lastActions: Record<string, number>): GameState {
  const people = state.people.map((p) => {
    if (!p.alive || p.relation === 'ex') return p
    if ((lastActions[`time:${p.id}`] ?? 0) > 0) return p
    const decay =
      p.relation === 'partner' ? 7 : p.relation === 'child' ? 3 : p.relation === 'parent' ? 2 : 4
    return { ...p, closeness: clamp(p.closeness - decay) }
  })
  return { ...state, people }
}

export function ageUp(state: GameState): GameState {
  if (state.dead || state.queue.length > 0) return state
  const lastActions = state.yearActions
  const money0 = state.money
  let next: GameState = {
    ...state,
    age: state.age + 1,
    yearActions: {},
  }
  next = yearlyJobAndSchool(next)
  next = applyHobbyYear(next)
  next = applyClubYear(next)
  next = agingBody(next)
  next = agePeople(next)
  next = applyNpcYear(next, lastActions)
  next = agePet(next)
  next = driftBonds(next, lastActions)
  if (state.jailYears > 0) {
    const left = Math.max(0, next.jailYears - 1)
    next = { ...next, jailYears: left }
    if (left === 0) {
      next = {
        ...next,
        log: [logEntry(next.age, 'You were released. The sky is larger than you remembered.', 'special', '🌤️'), ...next.log],
      }
    }
  }
  next = playerDeathCheck(next)
  next = {
    ...next,
    lastRecap: {
      age: next.age,
      moneyDelta: next.money - money0,
      gpa:
        next.education.stage === 'school' || next.education.stage === 'university'
          ? Math.round(next.education.gpa * 10) / 10
          : undefined,
    },
  }
  if (next.dead) {
    return commit(next)
  }
  const events = collectYearEvents(next)
  next = { ...next, queue: [...next.queue, ...events] }
  return commit(next)
}

export function resolveChoice(state: GameState, choiceId: string): GameState {
  const event = state.queue[0]
  if (!event) return state
  const choice = event.choices.find((c) => c.id === choiceId)
  if (!choice) return state
  let next: GameState = { ...state, queue: state.queue.slice(1) }
  next = applyEffects(next, choice.effects)
  return commit(next)
}

function tooBroke(state: GameState, cost: number): GameState {
  return {
    ...state,
    queue: [...state.queue, notice('Not enough money', `You need ${formatMoney(cost)}, but you only have ${formatMoney(state.money)}.`)],
  }
}

function weddingOffer(name: string): QueuedEvent {
  return {
    id: uid(),
    title: 'The yes',
    body: `${name} said yes. The year still needs a stamp, a room, or a rain check.`,
    choices: [
      {
        id: 'clerk',
        label: 'Courthouse',
        effects: [{ special: 'marry' }],
      },
      {
        id: 'party',
        label: 'Throw a wedding',
        hint: '$2,800',
        effects: [
          {
            money: -2800,
            special: 'marry',
            stats: { happiness: 10 },
            log: `You threw a wedding. Someone cried at the wrong time, which was the right time.`,
            logTone: 'special',
            logIcon: '💍',
          },
        ],
      },
      {
        id: 'wait',
        label: 'Stay engaged',
        effects: [{ log: 'You stayed engaged. The stamp can wait.', logTone: 'neutral', logIcon: '💍' }],
      },
    ],
  }
}

function enrolled(state: GameState): boolean {
  return state.education.stage === 'school' || state.education.stage === 'university'
}

export function yearlySalary(state: GameState): number {
  if (!state.job) return 0
  const career = CAREERS.find((c) => c.id === state.job!.careerId)
  if (career?.partTime) return state.job.salary
  if (enrolled(state)) return Math.round(state.job.salary * 0.45)
  return state.job.salary
}

function hire(state: GameState, career: Career): GameState {
  const aligned = careerAligned(career, state.education.major)
  const salary = career.partTime
    ? career.salary + randInt(-200, 400)
    : Math.round((career.salary + randInt(-2000, 4000)) * (aligned ? 1.12 : 1))
  const job: Job = {
    careerId: career.id,
    title: career.title,
    company: pick(career.companies),
    salary,
    performance: randInt(aligned ? 55 : 45, aligned ? 80 : 70),
    years: 0,
  }
  return applyEffects(state, [
    {
      job,
      stats: { happiness: 6 },
      log: `You were hired as a ${job.title} at ${job.company} (${formatMoney(job.salary)}/year)${aligned ? ' — your major helped.' : ''}.`,
      logTone: 'good',
      logIcon: '💼',
    },
  ])
}

export function netWorth(state: GameState): number {
  return state.money + state.assets.reduce((s, a) => s + a.value, 0)
}

export function livingKids(state: GameState): Person[] {
  return state.people.filter((p) => p.relation === 'child' && p.alive)
}

export function reincarnateAsChild(state: GameState, childId: string): GameState {
  const child = state.people.find((p) => p.id === childId && p.relation === 'child')
  if (!child) return createLife()
  const next = createLife({
    firstName: child.name.split(' ')[0],
    lastName: state.lastName,
    gender: child.gender,
    country: state.country,
  })
  next.age = child.age
  next.city = state.city
  next.money = Math.max(0, Math.round(netWorth(state) * (state.heirId === childId ? 0.4 : 0.12)))
  if (child.age >= 18) {
    next.education = { stage: 'graduated', yearsDone: 12, gpa: 3.1, degree: undefined }
  } else if (child.age >= 5) {
    next.education = { stage: 'school', yearsDone: child.age - 5, gpa: 3.0 }
  }
  const you: Person = {
    id: uid(),
    name: fullName(state),
    gender: state.gender,
    age: state.age,
    relation: 'parent',
    closeness: 80,
    alive: false,
    job: state.job?.title,
  }
  const otherParent = partner(state)
  next.people = [
    you,
    ...(otherParent
      ? [{ ...otherParent, id: uid(), relation: 'parent' as const }]
      : next.people.filter((p) => p.relation === 'parent').slice(0, 1)),
    ...state.people
      .filter((p) => p.relation === 'child' && p.id !== childId)
      .map((p) => ({ ...p, id: uid(), relation: 'sibling' as const })),
  ]
  next.log = [
    logEntry(
      next.age,
      state.heirId === childId
        ? `A new life: you are ${child.name}, named in the will of ${fullName(state)}.`
        : `A new life: you are ${child.name}, child of ${fullName(state)}.`,
      'special',
      '🔁',
    ),
    ...next.log,
  ]
  return commit(next)
}

export type ActName =
  | 'study'
  | 'dropOut'
  | 'enrollUni'
  | 'workHard'
  | 'slack'
  | 'askRaise'
  | 'quitJob'
  | 'applyJob'
  | 'gym'
  | 'library'
  | 'party'
  | 'vacation'
  | 'doctor'
  | 'therapist'
  | 'volunteer'
  | 'casino'
  | 'lottery'
  | 'shoplift'
  | 'graffiti'
  | 'joyride'
  | 'lawyer'
  | 'communityService'
  | 'spendTime'
  | 'gift'
  | 'argue'
  | 'askOut'
  | 'propose'
  | 'wedding'
  | 'compliment'
  | 'gig'
  | 'breakup'
  | 'haveChild'
  | 'askMoney'
  | 'findDate'
  | 'buyAsset'
  | 'sellAsset'
  | 'rentOut'
  | 'stopRent'
  | 'retire'
  | 'emigrate'
  | 'adoptPet'
  | 'walkPet'
  | 'social'
  | 'borrow'
  | 'surgery'
  | 'pickHobby'
  | 'practiceHobby'
  | 'joinClub'
  | 'practiceClub'
  | 'dateNight'
  | 'drivingTest'
  | 'nameHeir'

export function act(
  state: GameState,
  name: ActName,
  extra?: { personId?: string; careerId?: string; assetId?: string; country?: string },
): GameState {
  if (state.dead || state.queue.length > 0) return state
  const run = (next: GameState) => commit(next)
  const jailed = state.jailYears > 0
  if (jailed && !['gym', 'library', 'doctor', 'volunteer', 'practiceHobby'].includes(name)) {
    return run({
      ...state,
      queue: [...state.queue, notice('Locked up', 'That is not on the prison menu.')],
    })
  }

  switch (name) {
    case 'study': {
      if (actionCount(state, 'study') >= 2) {
        return run({ ...state, queue: [...state.queue, notice('Enough studying', 'Your brain has filed for the weekend.')] })
      }
      let next = bumpAction(state, 'study')
      next = applyEffects(next, [
        {
          stats: { smarts: 5, happiness: -2 },
          log:
            next.education.stage === 'university'
              ? 'You studied until the footnotes started looking personal.'
              : 'You studied. Somewhere, a teacher felt a disturbance.',
          logTone: 'good',
          logIcon: '📚',
        },
      ])
      return run(next)
    }
    case 'dropOut': {
      if (state.education.stage !== 'school' && state.education.stage !== 'university') return state
      return run(
        applyEffects(state, [
          {
            educationStage: 'dropped',
            stats: { happiness: 4, smarts: -4 },
            log: 'You dropped out. The future is unofficial now.',
            logTone: 'bad',
            logIcon: '🚪',
          },
        ]),
      )
    }
    case 'enrollUni': {
      if (state.age < 18) return state
      if (state.education.stage === 'university' || state.education.degree) return state
      return run(
        applyEffects(state, [
          {
            special: 'startUni',
            stats: { smarts: 3, happiness: 2 },
            log: 'You enrolled in university.',
            logTone: 'special',
            logIcon: '🎓',
          },
        ]),
      )
    }
    case 'workHard': {
      if (!state.job) return state
      if (actionCount(state, 'workHard') >= 1) {
        return run({ ...state, queue: [...state.queue, notice('HR noticed', 'You already overachieved this year. They are frightened.')] })
      }
      return run(
        applyEffects(bumpAction(state, 'workHard'), [
          {
            performance: 12,
            stats: { happiness: -4, smarts: 2 },
            money: Math.round(state.job.salary * 0.02),
            log: 'You worked overtime and collected a small bonus and a large sigh.',
            logTone: 'neutral',
            logIcon: '💼',
          },
        ]),
      )
    }
    case 'slack': {
      if (!state.job) return state
      return run(
        applyEffects(state, [
          {
            performance: -10,
            stats: { happiness: 6 },
            log: 'You slacked off. The printer jammed in your honor.',
            logTone: 'neutral',
            logIcon: '💼',
          },
        ]),
      )
    }
    case 'askRaise': {
      if (!state.job) return state
      if (actionCount(state, 'askRaise') >= 1) return state
      const next = bumpAction(state, 'askRaise')
      if (state.job.performance > 65 && chance(0.55 + state.job.performance / 400)) {
        const bump = Math.round(state.job.salary * 0.08)
        return run({
          ...applyEffects(next, [
            { stats: { happiness: 8 }, log: `You got a raise of ${formatMoney(bump)}.`, logTone: 'good', logIcon: '💰' },
          ]),
          job: { ...state.job, salary: state.job.salary + bump },
        })
      }
      return run(
        applyEffects(next, [
          { stats: { happiness: -6 }, log: 'You asked for a raise and received a speech about “tight budgets.”', logTone: 'bad', logIcon: '💼' },
        ]),
      )
    }
    case 'quitJob': {
      if (!state.job) return state
      return run(
        applyEffects(state, [
          { job: 'quit', stats: { happiness: 4 }, log: `You quit your job as a ${state.job.title}.`, logTone: 'neutral', logIcon: '💼' },
        ]),
      )
    }
    case 'applyJob': {
      const career = CAREERS.find((c) => c.id === extra?.careerId)
      if (!career) return state
      if (state.job?.careerId === career.id) {
        return run({ ...state, queue: [...state.queue, notice('Already there', 'You already wear that badge.')] })
      }
      let next = state
      if (state.job) {
        next = applyEffects(next, [
          { job: 'quit', log: `You left your job as a ${state.job.title}.`, logTone: 'neutral', logIcon: '💼' },
        ])
      }
      if (
        !meetsCareer(career, {
          age: next.age,
          smarts: next.stats.smarts,
          looks: next.stats.looks,
          stage: next.education.stage,
          degree: next.education.degree,
          major: next.education.major,
        })
      ) {
        return run(
          applyEffects(next, [
            { stats: { happiness: -3 }, log: `You applied to be a ${career.title} and did not make the cut.`, logTone: 'bad', logIcon: '💼' },
          ]),
        )
      }
      const aligned = careerAligned(career, next.education.major)
      const odds = 0.35 + next.stats.smarts / 250 + next.stats.looks / 400 + (next.education.degree ? 0.15 : 0) + (aligned ? 0.12 : 0)
      if (chance(odds)) return run(hire(next, career))
      return run(
        applyEffects(next, [
          { stats: { happiness: -4 }, log: `You interviewed for ${career.title} and got the polite version of no.`, logTone: 'bad', logIcon: '💼' },
        ]),
      )
    }
    case 'gym': {
      if (actionCount(state, 'gym') >= 3) {
        return run({ ...state, queue: [...state.queue, notice('Rest day', 'Even legends take a rest day.')] })
      }
      return run(
        applyEffects(bumpAction(state, 'gym'), [
          { stats: { health: 6, looks: 4, happiness: 2 }, log: 'You went to the gym and negotiated with gravity.', logTone: 'good', logIcon: '💪' },
        ]),
      )
    }
    case 'library': {
      if (actionCount(state, 'library') >= 3) return state
      return run(
        applyEffects(bumpAction(state, 'library'), [
          { stats: { smarts: 5, happiness: 1 }, log: 'You spent an afternoon in the library. The silence was expensive in the best way.', logTone: 'good', logIcon: '📚' },
        ]),
      )
    }
    case 'party': {
      if (state.age < 18) return state
      return run(
        applyEffects(state, [
          { stats: { happiness: 8, health: -3, smarts: -1 }, money: -40, log: 'You went out. The night was loud. Morning will invoice you.', logTone: 'good', logIcon: '🎉' },
        ]),
      )
    }
    case 'vacation': {
      const cost = 1800
      if (state.money < cost) return run(tooBroke(state, cost))
      return run(
        applyEffects(state, [
          { money: -cost, stats: { happiness: 16, health: 4 }, log: 'You took a vacation and collected a sunburn and a better mood.', logTone: 'good', logIcon: '✈️' },
        ]),
      )
    }
    case 'doctor': {
      if (actionCount(state, 'doctor') >= 1) return state
      const cost = 220
      if (state.money < cost && state.age >= 18) return run(tooBroke(state, cost))
      let next = applyEffects(bumpAction(state, 'doctor'), [
        { money: state.age >= 18 ? -cost : 0, stats: { health: 22, happiness: 2 }, log: 'A doctor poked, nodded, and sent you home slightly less mysterious.', logTone: 'good', logIcon: '🩺' },
      ])
      if (next.ailments.length > 0 && chance(0.62)) {
        const [gone, ...rest] = next.ailments
        const ail = ailmentById(gone ?? '')
        next = {
          ...next,
          ailments: rest,
          log: [logEntry(next.age, ail ? `Treatment eased your ${ail.label.toLowerCase()}.` : 'Treatment helped.', 'good', '🩺'), ...next.log],
        }
      }
      return run(next)
    }
    case 'therapist': {
      const cost = 160
      if (state.age < 14) return state
      if (state.money < cost && state.age >= 18) return run(tooBroke(state, cost))
      let next = applyEffects(state, [
        { money: state.age >= 18 ? -cost : 0, stats: { happiness: 14, smarts: 2 }, log: 'You talked to a therapist and unpacked a few boxes you had labeled “later.”', logTone: 'good', logIcon: '🛋️' },
      ])
      if (next.ailments.includes('anxiety')) {
        next = {
          ...next,
          ailments: next.ailments.filter((id) => id !== 'anxiety'),
          log: [logEntry(next.age, 'Therapy loosened the grip of anxiety.', 'good', '🛋️'), ...next.log],
        }
      }
      return run(next)
    }
    case 'volunteer': {
      return run(
        applyEffects(state, [
          { karma: 10, stats: { happiness: 6 }, log: 'You volunteered. The world did not heal, but a corner of it noticed.', logTone: 'good', logIcon: '💛' },
        ]),
      )
    }
    case 'casino': {
      if (state.age < 18) return state
      const bet = 100
      if (state.money < bet) return run(tooBroke(state, bet))
      if (chance(0.46)) {
        return run(
          applyEffects(state, [
            { money: 180, stats: { happiness: 8 }, karma: -2, log: 'The casino blinked first. You walked out louder than you walked in.', logTone: 'good', logIcon: '🎲' },
          ]),
        )
      }
      return run(
        applyEffects(state, [
          { money: -bet, stats: { happiness: -6 }, log: 'The casino kept your money and your optimism.', logTone: 'bad', logIcon: '🎲' },
        ]),
      )
    }
    case 'lottery': {
      if (state.age < 18) return state
      if (state.money < 10) return run(tooBroke(state, 10))
      const roll = Math.random()
      if (roll < 0.0008) {
        return run(
          applyEffects(state, [
            { money: 1000000 - 10, stats: { happiness: 40 }, fame: 25, log: 'You won the lottery. Reality will need a minute.', logTone: 'special', logIcon: '🎟️' },
          ]),
        )
      }
      if (roll < 0.02) {
        return run(
          applyEffects(state, [
            { money: 800, stats: { happiness: 12 }, log: 'A lottery ticket actually paid. You checked it three times.', logTone: 'good', logIcon: '🎟️' },
          ]),
        )
      }
      return run(
        applyEffects(state, [
          { money: -10, log: 'You bought a lottery ticket and donated $10 to chaos.', logTone: 'neutral', logIcon: '🎟️' },
        ]),
      )
    }
    case 'shoplift': {
      if (state.age < 14) return state
      if (actionCount(state, 'crime') >= 2) return state
      const next = bumpAction(state, 'crime')
      if (chance(0.58)) {
        const haul = randInt(20, 220)
        return run(
          applyEffects(next, [
            { money: haul, karma: -10, stats: { happiness: 4 }, log: `You shoplifted and got away with ${formatMoney(haul)} in merchandise energy.`, logTone: 'bad', logIcon: '🥷' },
          ]),
        )
      }
      return run(
        applyEffects(next, [
          {
            money: -400,
            karma: -6,
            criminal: 1,
            jail: state.criminalRecord >= 1 ? randInt(1, 3) : 0,
            stats: { happiness: -12 },
            log: 'You got caught shoplifting. The universe issued a receipt.',
            logTone: 'bad',
            logIcon: '🚨',
          },
        ]),
      )
    }
    case 'graffiti': {
      if (state.age < 15) return state
      if (actionCount(state, 'crime') >= 2) return state
      const next = bumpAction(state, 'crime')
      if (chance(0.62)) {
        return run(
          applyEffects(next, [
            { fame: 5, karma: -8, stats: { happiness: 5, looks: 2 }, log: 'You left a mural where a wall used to be boring.', logTone: 'bad', logIcon: '🎨' },
          ]),
        )
      }
      return run(
        applyEffects(next, [
          {
            karma: -4,
            criminal: 1,
            jail: state.criminalRecord >= 2 ? 1 : 0,
            stats: { happiness: -8 },
            log: 'You got caught tagging. The wall kept the last word.',
            logTone: 'bad',
            logIcon: '🚨',
          },
        ]),
      )
    }
    case 'joyride': {
      if (state.age < 16) return state
      if (!state.flags.includes('license')) {
        return run({ ...state, queue: [...state.queue, notice('No license', 'The car disagrees with your legal status.')] })
      }
      if (actionCount(state, 'crime') >= 2) return state
      const next = bumpAction(state, 'crime')
      if (chance(0.5)) {
        return run(
          applyEffects(next, [
            { karma: -12, stats: { happiness: 8, looks: 3 }, log: 'You took a car for a night it was not invited to.', logTone: 'bad', logIcon: '🚗' },
          ]),
        )
      }
      return run(
        applyEffects(next, [
          {
            karma: -8,
            criminal: 1,
            jail: state.criminalRecord >= 1 ? randInt(1, 2) : 0,
            stats: { happiness: -14, health: -6 },
            log: 'The joyride ended with lights and a lecture.',
            logTone: 'bad',
            logIcon: '🚨',
          },
        ]),
      )
    }
    case 'lawyer': {
      if (state.age < 18 || state.criminalRecord < 1) return state
      const cost = 3200
      if (state.money < cost) return run(tooBroke(state, cost))
      if (actionCount(state, 'lawyer') >= 1) return state
      const next = bumpAction(state, 'lawyer')
      if (chance(0.7)) {
        return run(
          applyEffects(next, [
            { money: -cost, criminal: -1, stats: { happiness: 4 }, log: 'A lawyer turned a mark on your record into an expensive story.', logTone: 'good', logIcon: '⚖️' },
          ]),
        )
      }
      return run(
        applyEffects(next, [
          { money: -cost, stats: { happiness: -4 }, log: 'You paid a lawyer. The record stayed put and billed you anyway.', logTone: 'bad', logIcon: '⚖️' },
        ]),
      )
    }
    case 'communityService': {
      if (state.age < 14) return state
      if (actionCount(state, 'communityService') >= 1) return state
      const next = bumpAction(state, 'communityService')
      const cleared = state.criminalRecord > 0 && chance(0.55)
      return run(
        applyEffects(next, [
          {
            karma: 10,
            criminal: cleared ? -1 : 0,
            stats: { happiness: 2, health: 1 },
            log: cleared
              ? 'You picked up trash until a mark on your record got bored and left.'
              : 'You did community service. The street looked slightly less ashamed.',
            logTone: 'good',
            logIcon: '🧹',
          },
        ]),
      )
    }
    case 'spendTime': {
      const person = state.people.find((p) => p.id === extra?.personId && p.alive)
      if (!person) return state
      return run(
        applyEffects(bumpAction(state, `time:${person.id}`), [
          {
            person: { id: person.id, closeness: 9 },
            stats: { happiness: 5 },
            log: `You spent time with ${person.name}.`,
            logTone: 'good',
            logIcon: '🤝',
          },
        ]),
      )
    }
    case 'gift': {
      const person = state.people.find((p) => p.id === extra?.personId && p.alive)
      if (!person) return state
      const cost = 60
      if (state.money < cost) return run(tooBroke(state, cost))
      return run(
        applyEffects(bumpAction(state, `time:${person.id}`), [
          {
            money: -cost,
            person: { id: person.id, closeness: 12 },
            stats: { happiness: 4 },
            log: `You gave ${person.name} a gift.`,
            logTone: 'good',
            logIcon: '🎁',
          },
        ]),
      )
    }
    case 'argue': {
      const person = state.people.find((p) => p.id === extra?.personId && p.alive)
      if (!person) return state
      return run(
        applyEffects(state, [
          {
            person: { id: person.id, closeness: -12 },
            stats: { happiness: -6 },
            log: `You argued with ${person.name}.`,
            logTone: 'bad',
            logIcon: '💢',
          },
        ]),
      )
    }
    case 'askOut': {
      const person = state.people.find((p) => p.id === extra?.personId && p.alive)
      if (!person || state.age < 18 || person.age < 18 || partner(state)) return state
      if (person.closeness > 48 && chance(0.5 + person.closeness / 200)) {
        return run({
          ...state,
          people: state.people.map((p) => (p.id === person.id ? { ...p, relation: 'partner' as const, closeness: p.closeness + 10 } : p)),
          stats: applyStat(state.stats, { happiness: 12 }),
          log: [logEntry(state.age, `You and ${person.name} started dating.`, 'special', '❤️'), ...state.log],
        })
      }
      return run(
        applyEffects(state, [
          { person: { id: person.id, closeness: -8 }, stats: { happiness: -8 }, log: `${person.name} turned you down.`, logTone: 'bad', logIcon: '💔' },
        ]),
      )
    }
    case 'propose': {
      const p = extra?.personId ? state.people.find((x) => x.id === extra.personId) : partner(state)
      if (!p || p.relation !== 'partner' || state.age < 18 || state.married) return state
      if (state.flags.includes('engaged')) {
        return run({ ...state, queue: [...state.queue, weddingOffer(p.name)] })
      }
      const cost = 800
      if (state.money < cost) return run(tooBroke(state, cost))
      if (p.closeness >= 68) {
        const next = applyEffects(
          { ...state, money: state.money - cost },
          [
            {
              milestone: 'engaged',
              person: { id: p.id, closeness: 8 },
              stats: { happiness: 10 },
              log: `${p.name} said yes. You are engaged.`,
              logTone: 'special',
              logIcon: '💍',
            },
          ],
        )
        return run({ ...next, queue: [...next.queue, weddingOffer(p.name)] })
      }
      return run(
        applyEffects(state, [
          { money: -cost, person: { id: p.id, closeness: -10 }, stats: { happiness: -14 }, log: `${p.name} said not yet. The ring learned humility.`, logTone: 'bad', logIcon: '💍' },
        ]),
      )
    }
    case 'wedding': {
      const p = partner(state)
      if (!p || state.married || !state.flags.includes('engaged') || state.age < 18) return state
      return run({ ...state, queue: [...state.queue, weddingOffer(p.name)] })
    }
    case 'compliment': {
      const person = state.people.find((x) => x.id === extra?.personId && x.alive)
      if (!person) return state
      return run(
        applyEffects(bumpAction(state, `time:${person.id}`), [
          {
            person: { id: person.id, closeness: 6 },
            stats: { happiness: 4 },
            log: `You complimented ${person.name}. The air got cheaper.`,
            logTone: 'good',
            logIcon: '✨',
          },
        ]),
      )
    }
    case 'gig': {
      if (state.age < 13) return state
      if (actionCount(state, 'gig') >= 3) {
        return run({ ...state, queue: [...state.queue, notice('Enough gigs', 'Your Saturday is already spoken for.')] })
      }
      return run({ ...bumpAction(state, 'gig'), queue: [...state.queue, gigPicker()] })
    }
    case 'breakup': {
      return run(applyEffects(state, [{ special: 'breakup' }]))
    }
    case 'haveChild': {
      if (state.age < 18 || !partner(state)) return state
      return run(applyEffects(state, [{ special: 'haveChild' }]))
    }
    case 'askMoney': {
      const person = state.people.find((p) => p.id === extra?.personId && p.alive && p.relation === 'parent')
      if (!person) return state
      const amount =
        state.wealth === 'wealthy' ? randInt(400, 2500) : state.wealth === 'comfortable' ? randInt(40, 400) : randInt(10, 80)
      if (person.closeness > 40 && chance(0.7)) {
        return run(
          applyEffects(state, [
            { money: amount, person: { id: person.id, closeness: -3 }, log: `${person.name} sent you ${formatMoney(amount)}.`, logTone: 'good', logIcon: '💸' },
          ]),
        )
      }
      return run(
        applyEffects(state, [
          { person: { id: person.id, closeness: -6 }, stats: { happiness: -3 }, log: `${person.name} declined to bankroll you this time.`, logTone: 'bad', logIcon: '💸' },
        ]),
      )
    }
    case 'findDate': {
      if (state.age < 18 || partner(state)) return state
      if (actionCount(state, 'findDate') >= 2) return state
      const g = randomGender()
      const date: Omit<Person, 'id'> = {
        name: firstName(g),
        gender: g,
        age: clamp(state.age + randInt(-4, 5), 18, 80),
        relation: 'friend',
        closeness: randInt(30, 55),
        alive: true,
        job: pick(['Barista', 'Designer', 'Nurse', 'Chef', 'Student', 'Engineer', 'Musician', 'Teacher']),
      }
      const next = bumpAction(state, 'findDate')
      return run({
        ...next,
        queue: [
          ...next.queue,
          {
            id: uid(),
            title: 'Someone new',
            body: `You meet ${date.name}, ${date.age}, ${date.job?.toLowerCase() ?? 'mysterious'}. There is chemistry, or at least a shared playlist.`,
            choices: [
              {
                id: 'date',
                label: 'Ask them out',
                effects: [
                  { addPerson: { ...date, relation: 'partner', closeness: 50 }, stats: { happiness: 10 }, log: `You started dating ${date.name}.`, logTone: 'special', logIcon: '❤️' },
                ],
              },
              {
                id: 'friend',
                label: 'Keep it friendly',
                effects: [{ addPerson: date, log: `You and ${date.name} swapped numbers as friends.`, logTone: 'good', logIcon: '🤝' }],
              },
              { id: 'pass', label: 'Walk away', effects: [] },
            ],
          },
        ],
      })
    }
    case 'buyAsset': {
      const item = SHOP.find((s) => s.id === extra?.assetId)
      if (!item) return state
      if (state.assets.some((a) => a.name === item.name)) {
        return run({ ...state, queue: [...state.queue, notice('Already owned', `You already have a ${item.name}.`)] })
      }
      if (item.kind === 'car' && !state.flags.includes('license')) {
        return run({
          ...state,
          queue: [...state.queue, notice('No license', 'Pass a driving test before you buy a car.')],
        })
      }
      if (state.money < item.value) return run(tooBroke(state, item.value))
      const statBoost =
        item.kind === 'house' ? { happiness: 10 } : item.kind === 'car' ? { happiness: 6, looks: 3 } : { happiness: 3 }
      return run(
        applyEffects(state, [
          {
            money: -item.value,
            assetAdd: { name: item.name, value: item.value, kind: item.kind },
            stats: statBoost,
            log: `You bought a ${item.name} for ${formatMoney(item.value)}.`,
            logTone: 'good',
            logIcon: item.kind === 'house' ? '🏡' : item.kind === 'car' ? '🚗' : '🛒',
          },
        ]),
      )
    }
    case 'sellAsset': {
      const asset = state.assets.find((a) => a.id === extra?.assetId)
      if (!asset) return state
      const payout = Math.round(asset.value * 0.72)
      return run(
        applyEffects(state, [
          {
            money: payout,
            assetRemove: asset.id,
            stats: { happiness: -3 },
            log: `You sold your ${asset.name} for ${formatMoney(payout)}.`,
            logTone: 'neutral',
            logIcon: '💰',
          },
        ]),
      )
    }
    case 'rentOut': {
      const asset = state.assets.find((a) => a.id === extra?.assetId && a.kind === 'house')
      if (!asset || asset.rented || state.age < 18) return state
      return run(
        applyEffects(state, [
          {
            assetPatch: { id: asset.id, rented: true },
            stats: { happiness: -2 },
            log: `You listed ${asset.name} as a rental.`,
            logTone: 'neutral',
            logIcon: '🏡',
          },
        ]),
      )
    }
    case 'stopRent': {
      const asset = state.assets.find((a) => a.id === extra?.assetId && a.kind === 'house')
      if (!asset?.rented) return state
      return run(
        applyEffects(state, [
          {
            assetPatch: { id: asset.id, rented: false },
            stats: { happiness: 3 },
            log: `You took ${asset.name} off the rental market.`,
            logTone: 'good',
            logIcon: '🏡',
          },
        ]),
      )
    }
    case 'retire': {
      if (!state.job || state.age < 55) return state
      return run(
        applyEffects(state, [
          {
            retired: true,
            job: 'quit',
            stats: { happiness: 10, health: 3 },
            log: 'You retired.',
            logTone: 'special',
            logIcon: '🌅',
          },
        ]),
      )
    }
    case 'emigrate': {
      if (state.age < 18) return state
      const dest = PLACES.find((p) => p.country === extra?.country)
      if (!dest || dest.country === state.country) return state
      const cost = 4500
      if (state.money < cost) return run(tooBroke(state, cost))
      return run({
        ...applyEffects(state, [
          {
            money: -cost,
            stats: { happiness: 6, smarts: 3 },
            milestone: 'emigrated',
            log: `You emigrated to ${dest.city}, ${dest.country}.`,
            logTone: 'special',
            logIcon: '✈️',
          },
        ]),
        country: dest.country,
        city: dest.city,
      })
    }
    case 'adoptPet': {
      if (state.age < 10) return state
      if (state.pet?.alive) {
        return run({ ...state, queue: [...state.queue, notice('Full house', `${state.pet.name} already has the good chair.`)] })
      }
      const cost = 220
      if (state.money < cost && state.age >= 18) return run(tooBroke(state, cost))
      return run(applyEffects({ ...state, money: state.age >= 18 ? state.money - cost : state.money }, [{ special: 'addPet' }]))
    }
    case 'walkPet': {
      if (!state.pet?.alive) return state
      return run(
        applyEffects(state, [
          { stats: { happiness: 6, health: 2 }, log: `You walked ${state.pet.name}. Both of you needed it.`, logTone: 'good', logIcon: '🐾' },
        ]),
      )
    }
    case 'social': {
      if (state.age < 13) return state
      if (actionCount(state, 'social') >= 3) return state
      return run(
        applyEffects(bumpAction(state, 'social'), [
          { fame: 4, stats: { happiness: 2, looks: 1 }, log: 'You posted something. The algorithm shrugged, then nodded.', logTone: 'neutral', logIcon: '📱' },
        ]),
      )
    }
    case 'borrow': {
      if (state.age < 18) return state
      if (state.loan) {
        return run({ ...state, queue: [...state.queue, notice('Already in debt', 'Pay this one down first.')] })
      }
      return run(applyEffects(state, [{ loan: 8000 }]))
    }
    case 'surgery': {
      if (state.age < 18) return state
      const cost = 8500
      if (state.money < cost) return run(tooBroke(state, cost))
      return run(
        applyEffects(state, [
          { money: -cost, stats: { looks: 14, health: -6, happiness: 4 }, log: 'You paid for cosmetic work. The mirror needed a minute to catch up.', logTone: 'neutral', logIcon: '✨' },
        ]),
      )
    }
    case 'pickHobby': {
      if (state.age < 8) return state
      return run({ ...state, queue: [...state.queue, hobbyPicker()] })
    }
    case 'practiceHobby': {
      if (!state.hobby) {
        return run({ ...state, queue: [...state.queue, hobbyPicker()] })
      }
      if (actionCount(state, 'practiceHobby') >= 2) return state
      const boost = hobbyYearly(state.hobby)
      return run(
        applyEffects(bumpAction(state, 'practiceHobby'), [
          {
            stats: {
              happiness: (boost.happiness ?? 0) + 2,
              health: boost.health,
              smarts: boost.smarts,
              looks: boost.looks,
            },
            fame: boost.fame,
            log: 'You practiced your hobby like it owed you rent.',
            logTone: 'good',
            logIcon: '🎯',
          },
        ]),
      )
    }
    case 'joinClub': {
      const enrolled = state.education.stage === 'school' || state.education.stage === 'university'
      if (!enrolled || state.age < 10) return state
      return run({ ...state, queue: [...state.queue, clubPicker()] })
    }
    case 'practiceClub': {
      const enrolled = state.education.stage === 'school' || state.education.stage === 'university'
      if (!enrolled || state.age < 10) return state
      if (!state.club) {
        return run({ ...state, queue: [...state.queue, clubPicker()] })
      }
      if (actionCount(state, 'practiceClub') >= 2) return state
      const boost = clubYearly(state.club)
      return run(
        applyEffects(bumpAction(state, 'practiceClub'), [
          {
            stats: {
              happiness: (boost.happiness ?? 0) + 1,
              health: boost.health,
              smarts: boost.smarts,
              looks: boost.looks,
            },
            fame: boost.fame,
            log: 'You stayed after the bell and practiced like the flyer promised.',
            logTone: 'good',
            logIcon: '🏫',
          },
        ]),
      )
    }
    case 'dateNight': {
      if (state.age < 18) return state
      const person = state.people.find((p) => p.id === extra?.personId && p.alive && p.relation === 'partner')
      if (!person || person.age < 18) return state
      if (actionCount(state, 'dateNight') >= 2) return state
      const cost = 90
      if (state.money < cost) return run(tooBroke(state, cost))
      return run(
        applyEffects(bumpAction(bumpAction(state, 'dateNight'), `time:${person.id}`), [
          {
            money: -cost,
            person: { id: person.id, closeness: 11 },
            stats: { happiness: 8 },
            log: `You took ${person.name} out. The night had a bill and a point.`,
            logTone: 'good',
            logIcon: '❤️',
          },
        ]),
      )
    }
    case 'drivingTest': {
      if (state.age < 16) return state
      if (state.flags.includes('license')) return state
      if (actionCount(state, 'drivingTest') >= 1) {
        return run({ ...state, queue: [...state.queue, notice('One test a year', 'The examiner has gone home.')] })
      }
      const cost = 75
      if (state.money < cost) return run(tooBroke(state, cost))
      const next = bumpAction(state, 'drivingTest')
      const odds = 0.4 + state.stats.smarts / 200
      if (chance(odds)) {
        return run(
          applyEffects(next, [
            {
              money: -cost,
              milestone: 'license',
              stats: { happiness: 8, smarts: 2 },
              log: 'You passed your driving test. The clipboard has retired from judging you.',
              logTone: 'good',
              logIcon: '🚗',
            },
          ]),
        )
      }
      return run(
        applyEffects(next, [
          {
            money: -cost,
            stats: { happiness: -6 },
            log: 'You failed the driving test. The cones survived. Your pride did not.',
            logTone: 'bad',
            logIcon: '🚗',
          },
        ]),
      )
    }
    case 'nameHeir': {
      if (state.age < 18) return state
      const person = state.people.find(
        (p) => p.id === extra?.personId && p.alive && (p.relation === 'child' || p.relation === 'partner'),
      )
      if (!person) return state
      return run({
        ...state,
        heirId: person.id,
        log: [logEntry(state.age, `You named ${person.name} in your will.`, 'special', '📜'), ...state.log],
      })
    }
    default:
      return state
  }
}

export function availableCareers(state: GameState): Career[] {
  return CAREERS.filter((c) =>
    meetsCareer(c, {
      age: state.age,
      smarts: state.stats.smarts,
      looks: state.stats.looks,
      stage: state.education.stage,
      degree: state.education.degree,
      major: state.education.major,
    }),
  )
}

export function resumeLines(state: GameState): string[] {
  const lines = [
    `${state.firstName} ${state.lastName}, ${calendarYear(state) - state.age}–${state.dead ? calendarYear(state) : 'present'}`,
    `Trait: ${state.trait}`,
    state.education.degree
      ? `${state.education.degree}${state.education.major ? ` (${majorLabel(state.education.major)})` : ''} · GPA ${state.education.gpa.toFixed(1)}`
      : `Education: ${state.education.stage}${state.education.major ? ` · ${majorLabel(state.education.major)}` : ''}`,
    state.job ? `${state.job.title} at ${state.job.company} · ${state.job.years} yrs` : state.retired ? 'Retired' : 'No current job',
    `Net worth ${formatMoney(netWorth(state))}`,
    `${livingKids(state).length} children · karma ${state.karma} · fame ${state.fame}`,
    state.ailments.length ? `Conditions: ${state.ailments.join(', ')}` : 'No lingering conditions',
    state.loan ? `Loan remaining ${formatMoney(state.loan.remaining)}` : 'No loan',
    state.hobby ? `Hobby: ${hobbyLabel(state.hobby)} (${state.hobbyYears} yrs)` : 'No hobby',
    state.club ? `Club: ${clubLabel(state.club)} (${state.clubYears} yrs)` : 'No club',
    state.heirId
      ? `Heir: ${state.people.find((p) => p.id === state.heirId)?.name ?? 'named'}`
      : 'No will',
    state.assets.some((a) => a.rented) ? `Rentals: ${state.assets.filter((a) => a.rented).map((a) => a.name).join(', ')}` : 'No rentals',
  ]
  return lines
}

export function countries(): string[] {
  return [...new Set(PLACES.map((p) => p.country))]
}
