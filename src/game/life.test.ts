import { describe, expect, it } from 'vitest'
import { act, ageUp, applyEffects, createLife, reincarnateAsChild, resolveChoice, yearlySalary } from './life'
import { epitaph } from './legacy'
import { migrate } from './migrate'
import { applyNpcBeat, tickNpcs } from './npcs'
import type { Person } from './types'

describe('createLife', () => {
  it('starts at age 0 with parents and save metadata', () => {
    const life = createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female', country: 'Canada' })
    expect(life.age).toBe(0)
    expect(life.firstName).toBe('Ada')
    expect(life.country).toBe('Canada')
    expect(life.saveVersion).toBe(8)
    expect(life.heirId).toBeNull()
    expect(life.ailments).toEqual([])
    expect(life.loan).toBeNull()
    expect(life.hobby).toBeNull()
    expect(life.club).toBeNull()
    expect(life.lastRecap).toBeNull()
    expect(life.people.some((p) => p.relation === 'parent')).toBe(true)
    expect(life.jailYears).toBe(0)
    expect(life.pet).toBeNull()
  })
})

describe('ageUp', () => {
  it('increments age when the event queue is empty', () => {
    const life = { ...createLife(), queue: [] }
    expect(ageUp(life).age).toBe(1)
  })

  it('does not age while an event is waiting', () => {
    const life = createLife()
    life.queue = [{ id: 'x', title: 't', body: 'b', choices: [{ id: 'ok', label: 'OK', effects: [] }] }]
    expect(ageUp(life).age).toBe(0)
  })
})

describe('applyEffects', () => {
  it('kills the player at 0 health', () => {
    const life = { ...createLife(), queue: [], stats: { happiness: 50, health: 4, smarts: 50, looks: 50 } }
    const next = applyEffects(life, [{ stats: { health: -20 } }])
    expect(next.dead).toBe(true)
    expect(next.deathCause).toBe('poor health')
  })

  it('adds jail time and drops the job', () => {
    const life = {
      ...createLife(),
      job: { careerId: 'office', title: 'Clerk', company: 'Nexora', salary: 40000, performance: 50, years: 1 },
    }
    const next = applyEffects(life, [{ jail: 2 }])
    expect(next.jailYears).toBe(2)
    expect(next.job).toBeNull()
  })
})

describe('resolveChoice', () => {
  it('applies the chosen effects and pops the queue', () => {
    const life = {
      ...createLife(),
      queue: [
        {
          id: 'e1',
          title: 'Test',
          body: 'Body',
          choices: [{ id: 'ok', label: 'OK', effects: [{ money: 25, log: 'Got 25' }] }],
        },
      ],
      money: 0,
    }
    const next = resolveChoice(life, 'ok')
    expect(next.queue).toHaveLength(0)
    expect(next.money).toBe(25)
  })
})

describe('act', () => {
  it('refuses a car without a license', () => {
    const life = { ...createLife(), age: 20, money: 50000, flags: [], queue: [] }
    const next = act(life, 'buyAsset', { assetId: 'beater' })
    expect(next.assets).toHaveLength(0)
    expect(next.queue[0]?.title).toBe('No license')
  })

  it('blocks most actions in jail', () => {
    const life = { ...createLife(), age: 22, jailYears: 1, queue: [], money: 500 }
    const next = act(life, 'party')
    expect(next.queue[0]?.title).toBe('Locked up')
  })
})

describe('migrate', () => {
  it('fills new fields on a legacy save', () => {
    const next = migrate({
      firstName: 'Sam',
      lastName: 'Kim',
      gender: 'male',
      stats: { happiness: 40, health: 40, smarts: 40, looks: 40 },
    })
    expect(next?.trait).toBe('ordinary')
    expect(next?.saveVersion).toBe(8)
    expect(next?.heirId).toBeNull()
    expect(next?.ailments).toEqual([])
    expect(next?.loan).toBeNull()
    expect(next?.hobby).toBeNull()
    expect(next?.hobbyYears).toBe(0)
    expect(next?.ribbons).toEqual([])
    expect(next?.jailYears).toBe(0)
  })

  it('rejects garbage', () => {
    expect(migrate(null)).toBeNull()
    expect(migrate({ hello: true })).toBeNull()
  })
})

describe('university finances', () => {
  it('charges tuition without stacking rent', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female', country: 'Canada' }),
      age: 19,
      queue: [],
      wealth: 'comfortable' as const,
      trait: 'ordinary' as const,
      flags: ['movedOut'],
      education: { stage: 'university' as const, yearsDone: 1, gpa: 3.2, major: 'arts' as const },
      people: [],
      money: 20000,
      job: null,
      retired: false,
      jailYears: 0,
    }
    const next = ageUp(life)
    expect(next.education.stage).toBe('university')
    expect(next.money).toBe(Math.round((20000 - 14000) * 1.015))
  })
})

describe('majors', () => {
  it('records a declared major', () => {
    const life = createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' })
    const next = applyEffects({ ...life, queue: [] }, [{ major: 'engineering' }])
    expect(next.education.major).toBe('engineering')
  })
})

describe('relationships', () => {
  it('lets closeness drift when nobody is visited', () => {
    const life = createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' })
    const parent = life.people.find((p) => p.relation === 'parent')
    if (!parent) throw new Error('missing parent')
    const before = parent.closeness
    const next = ageUp({
      ...life,
      queue: [],
      yearActions: {},
      people: life.people.map((p) => ({ ...p, age: 30, alive: true, closeness: before })),
    })
    const drifted = next.people.find((p) => p.id === parent.id)
    expect(drifted?.closeness).toBeLessThan(before)
  })

  it('keeps closeness when you spent time that year', () => {
    const life = createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' })
    const parent = life.people.find((p) => p.relation === 'parent')
    if (!parent) throw new Error('missing parent')
    const next = ageUp({
      ...life,
      queue: [],
      yearActions: { [`time:${parent.id}`]: 1 },
      people: life.people.map((p) => ({ ...p, age: 30, alive: true, closeness: 80 })),
    })
    expect(next.people.find((p) => p.id === parent.id)?.closeness).toBe(80)
  })
})

describe('loans', () => {
  it('adds cash and a repayment plan', () => {
    const life = { ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }), age: 22, queue: [], loan: null }
    const next = act(life, 'borrow')
    expect(next.money).toBe(life.money + 8000)
    expect(next.loan?.remaining).toBe(8000)
  })
})

describe('hobbies', () => {
  it('applies a yearly boost, recap, and ribbon', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      queue: [],
      hobby: 'writing' as const,
      hobbyYears: 2,
      stats: { happiness: 50, health: 50, smarts: 50, looks: 50 },
    }
    const next = ageUp(life)
    expect(next.hobbyYears).toBe(3)
    expect(next.stats.smarts).toBe(53)
    expect(next.lastRecap?.age).toBe(1)
    expect(next.ribbons).toContain('hobbyist')
  })

  it('lets you pick and practice twice a year', () => {
    const life = { ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }), age: 16, queue: [] }
    expect(act(life, 'pickHobby').queue[0]?.title).toBe('A way to spend the hours')
    const withHobby = {
      ...life,
      hobby: 'art' as const,
      hobbyYears: 1,
      stats: { happiness: 50, health: 50, smarts: 50, looks: 50 },
    }
    const once = act(withHobby, 'practiceHobby')
    const twice = act(once, 'practiceHobby')
    const blocked = act(twice, 'practiceHobby')
    expect(once.stats.happiness).toBeGreaterThan(50)
    expect(twice.stats.happiness).toBeGreaterThan(once.stats.happiness)
    expect(blocked.stats.happiness).toBe(twice.stats.happiness)
  })
})

describe('family milestones', () => {
  it('logs when a child starts school', () => {
    const life = createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' })
    const next = ageUp({
      ...life,
      queue: [],
      people: [
        ...life.people,
        { id: 'kid', name: 'Jo Reed', gender: 'male', age: 4, relation: 'child', closeness: 80, alive: true },
      ],
    })
    expect(next.people.find((p) => p.id === 'kid')?.age).toBe(5)
    expect(next.log.some((e) => e.text.includes('started school'))).toBe(true)
  })
})

describe('npc lives', () => {
  const adult = {
    id: 'npc1',
    name: 'Sam Kim',
    gender: 'male' as const,
    age: 34,
    relation: 'friend' as const,
    closeness: 60,
    alive: true,
  }

  it('hires, promotes, and retires on demand', () => {
    const hired = applyNpcBeat(adult, 'hire')
    expect(hired.person.job).toBeTruthy()
    expect(hired.text).toMatch(/started working/)
    const promoted = applyNpcBeat(hired.person, 'promote')
    expect(promoted.person.job).toBeTruthy()
    expect(promoted.text).toMatch(/new role/)
    const retired = applyNpcBeat({ ...hired.person, age: 67, job: 'Nurse' }, 'retire')
    expect(retired.person.job).toBe('Retired')
  })

  it('finds work for a jobless adult within a few years', () => {
    let people: Person[] = [adult]
    for (let i = 0; i < 50; i++) {
      const next = tickNpcs(people)
      people = next.people
      if (people[0]?.job) break
    }
    expect(people[0]?.job).toBeTruthy()
  })
})

describe('rentals', () => {
  it('pays rent and unlocks the landlord ribbon', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 22,
      queue: [],
      trait: 'ordinary' as const,
      flags: ['movedOut'],
      education: { stage: 'graduated' as const, yearsDone: 12, gpa: 3 },
      people: [],
      money: 20000,
      job: null,
      retired: false,
      jailYears: 0,
      assets: [{ id: 'h1', name: 'Rental bungalow', value: 100000, kind: 'house' as const, rented: true }],
    }
    const next = ageUp(life)
    expect(next.money).toBe(Math.round(16200 * 1.015))
    expect(next.ribbons).toContain('landlord')
    expect(next.log.some((e) => e.text.includes('Tenants paid'))).toBe(true)
  })

  it('lists a house as a rental', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 22,
      queue: [],
      assets: [{ id: 'h1', name: 'Family house', value: 340000, kind: 'house' as const }],
    }
    const next = act(life, 'rentOut', { assetId: 'h1' })
    expect(next.assets[0]?.rented).toBe(true)
  })
})

describe('school life', () => {
  it('applies a club year and the letter ribbon', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 14,
      queue: [],
      education: { stage: 'school' as const, yearsDone: 9, gpa: 3.1 },
      club: 'debate' as const,
      clubYears: 2,
      stats: { happiness: 50, health: 50, smarts: 50, looks: 50 },
    }
    const next = ageUp(life)
    expect(next.clubYears).toBe(3)
    expect(next.stats.smarts).toBe(53)
    expect(next.ribbons).toContain('letter')
    expect(next.lastRecap?.gpa).toBeTypeOf('number')
  })

  it('queues the dance at 17', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 16,
      queue: [],
      education: { stage: 'school' as const, yearsDone: 11, gpa: 3 },
      flags: [],
      jailYears: 0,
    }
    const next = ageUp(life)
    expect(next.age).toBe(17)
    expect(next.queue.some((e) => e.title === 'The dance')).toBe(true)
  })
})

describe('date night', () => {
  it('costs cash and raises closeness', () => {
    const partner = {
      id: 'p1',
      name: 'Sam Kim',
      gender: 'male' as const,
      age: 22,
      relation: 'partner' as const,
      closeness: 40,
      alive: true,
    }
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 22,
      queue: [],
      money: 200,
      people: [partner],
    }
    const next = act(life, 'dateNight', { personId: 'p1' })
    expect(next.money).toBe(110)
    expect(next.people[0]?.closeness).toBe(51)
  })
})

describe('crime', () => {
  it('caps trouble at two attempts a year', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 20,
      queue: [],
      yearActions: { crime: 2 },
      criminalRecord: 0,
      money: 0,
    }
    const next = act(life, 'shoplift')
    expect(next.criminalRecord).toBe(0)
    expect(next.yearActions.crime).toBe(2)
  })

  it('never lets the record go below zero', () => {
    const life = { ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }), queue: [], criminalRecord: 0 }
    const next = applyEffects(life, [{ criminal: -1 }])
    expect(next.criminalRecord).toBe(0)
  })

  it('lets a lawyer erase a mark', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 22,
      queue: [],
      money: 4000,
      criminalRecord: 2,
    }
    const next = applyEffects(life, [{ money: -3200, criminal: -1 }])
    expect(next.criminalRecord).toBe(1)
    expect(next.money).toBe(800)
  })
})

describe('legacy', () => {
  it('writes an epitaph', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      city: 'Toronto',
      yearBorn: 2000,
      age: 88,
      dead: true,
      deathCause: 'old age',
      job: null,
      retired: true,
    }
    expect(epitaph(life)).toMatch(/Ada Reed \(2000–2088\) of Toronto/)
    expect(epitaph(life)).toMatch(/old age/)
  })

  it('leaves the named heir a larger share', () => {
    const child = {
      id: 'kid',
      name: 'Jo Reed',
      gender: 'female' as const,
      age: 12,
      relation: 'child' as const,
      closeness: 80,
      alive: true,
    }
    const parent = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female', country: 'Canada' }),
      dead: true,
      deathCause: 'illness',
      money: 100000,
      assets: [],
      people: [child],
      heirId: 'kid',
    }
    const named = reincarnateAsChild(parent, 'kid')
    expect(named.money).toBe(40000)
    const other = reincarnateAsChild({ ...parent, heirId: null }, 'kid')
    expect(other.money).toBe(12000)
  })

  it('records a will', () => {
    const child = {
      id: 'kid',
      name: 'Jo Reed',
      gender: 'female' as const,
      age: 8,
      relation: 'child' as const,
      closeness: 70,
      alive: true,
    }
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 30,
      queue: [],
      people: [child],
    }
    const next = act(life, 'nameHeir', { personId: 'kid' })
    expect(next.heirId).toBe('kid')
    expect(next.ribbons).toContain('will')
  })
})

describe('driving test', () => {
  it('can be passed with enough attempts', () => {
    let life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 16,
      queue: [],
      money: 5000,
      flags: [] as string[],
      stats: { happiness: 50, health: 50, smarts: 95, looks: 50 },
    }
    for (let i = 0; i < 40; i++) {
      life = { ...act(life, 'drivingTest'), queue: [], yearActions: {} }
      if (life.flags.includes('license')) break
    }
    expect(life.flags).toContain('license')
  })
})

describe('work while enrolled', () => {
  it('pays part-time wages for a full-time title', () => {
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 19,
      queue: [],
      trait: 'ordinary' as const,
      flags: ['movedOut'],
      education: { stage: 'university' as const, yearsDone: 1, gpa: 3.2, major: 'arts' as const },
      people: [],
      money: 20000,
      job: {
        careerId: 'office',
        title: 'Office Assistant',
        company: 'Nexora',
        salary: 20000,
        performance: 60,
        years: 1,
      },
      retired: false,
      jailYears: 0,
    }
    expect(yearlySalary(life)).toBe(9000)
    const next = ageUp(life)
    expect(next.money).toBe(Math.round(15000 * 1.015))
  })
})

describe('engagement', () => {
  it('gets a yes without skipping the wedding', () => {
    const partner = {
      id: 'p1',
      name: 'Sam Kim',
      gender: 'male' as const,
      age: 22,
      relation: 'partner' as const,
      closeness: 80,
      alive: true,
    }
    const life = {
      ...createLife({ firstName: 'Ada', lastName: 'Reed', gender: 'female' }),
      age: 22,
      queue: [],
      money: 2000,
      people: [partner],
    }
    const engaged = act(life, 'propose', { personId: 'p1' })
    expect(engaged.married).toBe(false)
    expect(engaged.flags).toContain('engaged')
    expect(engaged.queue[0]?.title).toBe('The yes')
    const married = resolveChoice(engaged, 'clerk')
    expect(married.married).toBe(true)
  })
})

