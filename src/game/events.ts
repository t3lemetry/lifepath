import { AILMENTS } from './conditions'
import { hobbyLabel } from './hobbies'
import { clubLabel } from './school'
import { firstName, randomGender } from './names'
import type { GameState, Person, QueuedEvent } from './types'
import { chance, formatMoney, randInt, uid, weightedPick } from './util'

type Builder = {
  id: string
  once?: boolean
  guaranteed?: boolean
  weight: (s: GameState) => number
  build: (s: GameState) => QueuedEvent
}

const BUILDERS: Builder[] = [
  {
    id: 'start_school',
    once: true,
    guaranteed: true,
    weight: (s) => (s.age === 5 ? 1 : 0),
    build: () => ({
      id: uid(),
      title: 'First day',
      body: 'A backpack almost as big as you, a classroom that smells like crayons, and a teacher who already knows your name. School begins.',
      choices: [
        {
          id: 'excited',
          label: 'Run inside',
          effects: [
            { special: 'startSchool', stats: { happiness: 8, smarts: 3 }, log: 'You started school and waved at everyone like a celebrity.', logTone: 'good', logIcon: '🏫' },
          ],
        },
        {
          id: 'cling',
          label: 'Cling to a parent',
          effects: [
            { special: 'startSchool', stats: { happiness: -4, smarts: 2 }, log: 'You started school after a dramatic hallway farewell.', logTone: 'neutral', logIcon: '🏫' },
          ],
        },
      ],
    }),
  },
  {
    id: 'coming_of_age',
    once: true,
    guaranteed: true,
    weight: (s) => (s.age === 18 ? 1 : 0),
    build: (s) => ({
      id: uid(),
      title: 'Eighteen',
      body: `The calendar flipped. You are legally an adult in ${s.country}. High school is behind you, rent is ahead of you, and nobody can stop you from eating ice cream for dinner.`,
      choices: [
        {
          id: 'work',
          label: 'Find work',
          hint: 'Move out and start earning',
          effects: [
            { special: 'graduateSchool' },
            { special: 'moveOut' },
            { stats: { happiness: 4, smarts: 2 }, log: 'You graduated, moved out, and started hunting for a paycheck.', logTone: 'special', logIcon: '🎓' },
          ],
        },
        {
          id: 'uni',
          label: 'Go to university',
          hint: 'Tuition, all-nighters, a degree',
          effects: [
            { special: 'graduateSchool' },
            { special: 'startUni' },
            { special: 'moveOut' },
            { stats: { smarts: 6, happiness: 2 }, log: 'You graduated and enrolled in university. The library already knows your name.', logTone: 'special', logIcon: '🎓' },
          ],
        },
        {
          id: 'drift',
          label: 'Take a gap year',
          effects: [
            { special: 'graduateSchool' },
            { special: 'moveOut' },
            { stats: { happiness: 10, smarts: -2 }, log: 'You graduated, moved out, and decided the universe could wait a year.', logTone: 'good', logIcon: '🎒' },
          ],
        },
      ],
    }),
  },
  {
    id: 'prom',
    once: true,
    guaranteed: true,
    weight: (s) => (s.age === 17 && s.education.stage === 'school' && s.jailYears <= 0 ? 1 : 0),
    build: () => ({
      id: uid(),
      title: 'The dance',
      body: 'Someone rented a gym, hung lights that try very hard, and called it a milestone. A DJ is doing their best with a playlist older than your parents’ patience.',
      choices: [
        {
          id: 'dance',
          label: 'Dance like the photos will lie later',
          effects: [
            { stats: { happiness: 14, looks: 4 }, fame: 3, log: 'You went to the dance and used the entire floor.', logTone: 'good', logIcon: '🎉' },
          ],
        },
        {
          id: 'punch',
          label: 'Guard the punch',
          effects: [
            { stats: { happiness: 5, smarts: 2 }, log: 'You attended the dance from a folding chair with a cup. It still counted.', logTone: 'neutral', logIcon: '🎉' },
          ],
        },
        {
          id: 'skip',
          label: 'Stay home',
          effects: [
            { stats: { happiness: -4 }, log: 'You skipped the dance. The gym survived without you.', logTone: 'bad', logIcon: '🏠' },
          ],
        },
      ],
    }),
  },
  {
    id: 'retire_time',
    once: true,
    guaranteed: true,
    weight: (s) => (s.age === 65 && s.job && !s.retired ? 1 : 0),
    build: (s) => ({
      id: uid(),
      title: 'The long game',
      body: `A cake appears in the break room. Someone who still uses Comic Sans made a sign. You have been ${s.job?.title ?? 'working'} long enough to walk away.`,
      choices: [
        {
          id: 'retire',
          label: 'Retire',
          effects: [
            { retired: true, job: 'quit', stats: { happiness: 12, health: 4 }, log: 'You retired. The alarm clock has been demoted.', logTone: 'special', logIcon: '🌅' },
          ],
        },
        {
          id: 'stay',
          label: 'Keep working',
          effects: [
            { stats: { happiness: -2, money: 0 }, log: 'You ignored the cake and kept the job. The sign was recycled.', logTone: 'neutral', logIcon: '💼' },
          ],
        },
      ],
    }),
  },
  {
    id: 'centennial',
    once: true,
    guaranteed: true,
    weight: (s) => (s.age === 100 ? 1 : 0),
    build: (s) => ({
      id: uid(),
      title: 'One hundred',
      body: `A reporter wants a quote. A grandchild wants the last slice of cake. You have outlived trends, software, and several of your doctors.`,
      choices: [
        {
          id: 'wave',
          label: 'Wave at the camera',
          effects: [
            { fame: 20, stats: { happiness: 15 }, log: `${s.firstName} ${s.lastName} turned 100 and briefly became a local legend.`, logTone: 'special', logIcon: '🎂' },
          ],
        },
      ],
    }),
  },
  {
    id: 'partner_distance',
    guaranteed: true,
    weight: (s) => {
      const p = s.people.find((x) => x.relation === 'partner' && x.alive)
      return p && p.closeness < 22 ? 1 : 0
    },
    build: (s) => {
      const p = s.people.find((x) => x.relation === 'partner' && x.alive)!
      return {
        id: uid(),
        title: 'A quieter table',
        body: `${p.name} looks at you like a roommate who used to be a plot. Closeness is at ${p.closeness}%.`,
        choices: [
          {
            id: 'fight',
            label: 'Ask to try again',
            effects: [
              { person: { id: p.id, closeness: 16 }, touch: p.id, stats: { happiness: 4 }, log: `You asked ${p.name} to try again. The air got less expensive.`, logTone: 'good', logIcon: '❤️' },
            ],
          },
          {
            id: 'end',
            label: 'End it',
            effects: [{ special: 'breakup' }],
          },
        ],
      }
    },
  },
  {
    id: 'new_ailment',
    weight: (s) => (s.age >= 14 && s.ailments.length < 2 ? 3 : 0),
    build: (s) => {
      const pool = AILMENTS.filter((a) => !s.ailments.includes(a.id))
      const ail = pool[Math.floor(Math.random() * pool.length)] ?? AILMENTS[0]!
      return {
        id: uid(),
        title: 'A new normal',
        body: `A clinician says the word ${ail.label.toLowerCase()} like it is furniture you will now live with.`,
        choices: [
          {
            id: 'accept',
            label: 'Listen',
            effects: [{ ailment: ail.id, stats: { happiness: -4 } }],
          },
          {
            id: 'deny',
            label: 'Walk it off',
            effects: [{ ailment: ail.id, stats: { health: -6, happiness: -2 }, log: `You tried to ignore ${ail.label.toLowerCase()}. It did not ignore you.`, logTone: 'bad', logIcon: '🩺' }],
          },
        ],
      }
    },
  },
  {
    id: 'hobby_night',
    weight: (s) => (s.hobby && s.age >= 12 && s.jailYears <= 0 ? 5 : 0),
    build: (s) => ({
      id: uid(),
      title: 'Open night',
      body: `Someone asks you to bring your ${hobbyLabel(s.hobby)?.toLowerCase() ?? 'hobby'} into a room full of strangers and folding chairs.`,
      choices: [
        {
          id: 'go',
          label: 'Show up',
          effects: [
            { stats: { happiness: 8, looks: 2 }, fame: 4, log: 'You showed your hobby to a room that clapped like they meant it.', logTone: 'good', logIcon: '🎯' },
          ],
        },
        {
          id: 'skip',
          label: 'Keep it private',
          effects: [{ stats: { happiness: 1 }, log: 'You kept the hobby for yourself. The folding chairs survived.', logTone: 'neutral', logIcon: '🎯' }],
        },
      ],
    }),
  },
  {
    id: 'tenant_mess',
    weight: (s) => (s.assets.some((a) => a.kind === 'house' && a.rented) && s.jailYears <= 0 ? 5 : 0),
    build: (s) => {
      const house = s.assets.find((a) => a.kind === 'house' && a.rented)!
      const repair = Math.max(800, Math.round(house.value * 0.02))
      return {
        id: uid(),
        title: 'A tenant situation',
        body: `The people in ${house.name} have discovered plumbing. The plumbing has discovered them. Photos were sent. You will not recover the afternoon.`,
        choices: [
          {
            id: 'fix',
            label: `Fix it · ${formatMoney(repair)}`,
            effects: [
              {
                money: -repair,
                stats: { happiness: -2 },
                log: `You paid ${formatMoney(repair)} to keep ${house.name} habitable.`,
                logTone: 'neutral',
                logIcon: '🏡',
              },
            ],
          },
          {
            id: 'ignore',
            label: 'Call it character',
            effects: [
              {
                assetPatch: { id: house.id, value: Math.round(house.value * 0.94) },
                stats: { happiness: -4, karma: -4 },
                log: `You let ${house.name} take the hit. The photos multiplied.`,
                logTone: 'bad',
                logIcon: '🏡',
              },
            ],
          },
        ],
      }
    },
  },
  {
    id: 'club_trip',
    weight: (s) =>
      s.club && (s.education.stage === 'school' || s.education.stage === 'university') && s.age >= 12 && s.jailYears <= 0
        ? 5
        : 0,
    build: (s) => ({
      id: uid(),
      title: 'Away game',
      body: `Your ${clubLabel(s.club)?.toLowerCase() ?? 'club'} wants a bus, a permission slip, and six hours of someone else's playlist.`,
      choices: [
        {
          id: 'go',
          label: 'Go',
          effects: [
            {
              stats: { happiness: 8, smarts: 2 },
              fame: 2,
              log: 'You went on the club trip and came home louder.',
              logTone: 'good',
              logIcon: '🏫',
            },
          ],
        },
        {
          id: 'skip',
          label: 'Skip it',
          effects: [{ stats: { happiness: 1 }, log: 'You skipped the club trip and kept your Saturday.', logTone: 'neutral', logIcon: '🏫' }],
        },
      ],
    }),
  },
  {
    id: 'playground',
    weight: (s) => (s.age >= 4 && s.age <= 10 ? 8 : 0),
    build: () => ({
      id: uid(),
      title: 'The swings',
      body: 'A kid on the next swing launches themself with the confidence of a stunt double and clips you on the way down.',
      choices: [
        {
          id: 'shove',
          label: 'Shove back',
          effects: [
            { stats: { health: -5, happiness: 3 }, karma: -6, log: 'You shoved a kid off the swings and tasted gravel. Fair trade, you decided.', logTone: 'bad', logIcon: '😬' },
          ],
        },
        {
          id: 'teacher',
          label: 'Tell a teacher',
          effects: [
            { stats: { happiness: -2, smarts: 2 }, karma: 4, log: 'You reported the swing incident. Recess justice was slow but official.', logTone: 'neutral', logIcon: '🏫' },
          ],
        },
        {
          id: 'laugh',
          label: 'Shake it off',
          effects: [
            { stats: { happiness: 4, health: -1 }, log: 'You spit out wood chips and got back on the swing like a professional.', logTone: 'good', logIcon: '😄' },
          ],
        },
      ],
    }),
  },
  {
    id: 'stray',
    once: true,
    weight: (s) => (s.age >= 6 && s.age <= 14 ? 5 : 0),
    build: () => ({
      id: uid(),
      title: 'A follower',
      body: 'A dusty cat with the personality of a retired pirate follows you home and sits on your homework.',
      choices: [
        {
          id: 'keep',
          label: 'Keep the cat',
          effects: [
            { special: 'addPet', stats: { happiness: 12, health: -2 }, milestone: 'pet', log: 'You adopted a stray. It pays rent in purrs and chaos.', logTone: 'good', logIcon: '🐱' },
          ],
        },
        {
          id: 'shelter',
          label: 'Take it to a shelter',
          effects: [
            { karma: 8, stats: { happiness: 2 }, log: 'You walked a stray to the shelter and pretended you did not almost keep it.', logTone: 'good', logIcon: '🐱' },
          ],
        },
        {
          id: 'ignore',
          label: 'Walk away',
          effects: [
            { stats: { happiness: -6 }, karma: -3, log: 'You left the cat behind. It judged you. Fair.', logTone: 'bad', logIcon: '😿' },
          ],
        },
      ],
    }),
  },
  {
    id: 'fever',
    weight: (s) => (s.age >= 1 && s.age <= 12 ? 4 : 0),
    build: () => ({
      id: uid(),
      title: 'The flu',
      body: 'The world is made of blankets and soup. A thermometer becomes your worst enemy.',
      choices: [
        {
          id: 'rest',
          label: 'Rest',
          effects: [
            { stats: { health: -8, happiness: -4, smarts: 1 }, log: 'You spent a week as a burrito and slowly returned to society.', logTone: 'bad', logIcon: '🤒' },
          ],
        },
        {
          id: 'tough',
          label: 'Pretend you are fine',
          effects: [
            { stats: { health: -16, happiness: -2 }, log: 'You tried to power through a fever. The fever won in overtime.', logTone: 'bad', logIcon: '🤒' },
          ],
        },
      ],
    }),
  },
  {
    id: 'talent',
    weight: (s) => (s.age >= 7 && s.age <= 14 ? 4 : 0),
    build: () => ({
      id: uid(),
      title: 'Talent night',
      body: 'The school gym smells like floor wax and nerves. You can go on stage, hide in the choir, or fake a stomachache.',
      choices: [
        {
          id: 'sing',
          label: 'Perform',
          effects: [
            { stats: { happiness: 8, looks: 4 }, fame: 3, log: 'You performed at talent night. Someone recorded it. That someone was a parent.', logTone: 'good', logIcon: '🎤' },
          ],
        },
        {
          id: 'choir',
          label: 'Hide in the group',
          effects: [
            { stats: { happiness: 3 }, log: 'You mouthed along in the group number and survived with dignity intact.', logTone: 'neutral', logIcon: '🎤' },
          ],
        },
        {
          id: 'skip',
          label: 'Sit in the audience',
          effects: [
            { stats: { happiness: 1, looks: -1 }, log: 'You watched talent night and clapped at the legally required volume.', logTone: 'neutral', logIcon: '🪑' },
          ],
        },
      ],
    }),
  },
  {
    id: 'bully',
    weight: (s) => (s.age >= 9 && s.age <= 16 ? 6 : 0),
    build: () => ({
      id: uid(),
      title: 'Hallway politics',
      body: 'Someone with too much free time has decided your backpack is a joke and your existence is optional.',
      choices: [
        {
          id: 'standup',
          label: 'Stand up to them',
          effects: [
            { stats: { happiness: 4, health: -6, looks: 2 }, log: 'You stood up to a bully and collected a bruise like a souvenir.', logTone: 'neutral', logIcon: '👊' },
          ],
        },
        {
          id: 'adult',
          label: 'Get an adult',
          effects: [
            { stats: { happiness: 2, smarts: 3 }, karma: 3, log: 'You brought in an adult. The bully discovered consequences.', logTone: 'good', logIcon: '🏫' },
          ],
        },
        {
          id: 'shrink',
          label: 'Keep your head down',
          effects: [
            { stats: { happiness: -10, smarts: -1 }, log: 'You spent a year trying to become furniture. It only half worked.', logTone: 'bad', logIcon: '😞' },
          ],
        },
      ],
    }),
  },
  {
    id: 'exam',
    weight: (s) => (s.age >= 13 && s.age <= 18 && (s.education.stage === 'school' || s.education.stage === 'university') ? 7 : 0),
    build: (s) => ({
      id: uid(),
      title: 'The test',
      body: `A packet of questions sits in front of you. Your brain files a formal complaint. GPA is currently ${s.education.gpa.toFixed(1)}.`,
      choices: [
        {
          id: 'focus',
          label: 'Lock in',
          effects: [
            { stats: { smarts: 5, happiness: -3 }, log: 'You treated the exam like a boss fight and walked out blinking at daylight.', logTone: 'good', logIcon: '📝' },
          ],
        },
        {
          id: 'guess',
          label: 'Artistic guessing',
          effects: [
            { stats: { smarts: -2, happiness: 2 }, log: 'You guessed with confidence. The scantron did not share your optimism.', logTone: 'bad', logIcon: '📝' },
          ],
        },
      ],
    }),
  },
  {
    id: 'sports',
    weight: (s) => (s.age >= 12 && s.age <= 17 ? 5 : 0),
    build: () => ({
      id: uid(),
      title: 'Tryouts',
      body: 'Whistles. Cones. A coach who believes running is a personality. You could make the team — or invent a note from home.',
      choices: [
        {
          id: 'try',
          label: 'Go all out',
          effects: [
            { stats: { health: 8, looks: 4, happiness: 5, smarts: -1 }, log: 'You made a team and discovered new muscles, mostly the sore ones.', logTone: 'good', logIcon: '🏅' },
          ],
        },
        {
          id: 'bench',
          label: 'Join and jog politely',
          effects: [
            { stats: { health: 3, happiness: 2 }, log: 'You joined a team in a supporting role: morale, water, and occasional running.', logTone: 'neutral', logIcon: '🏅' },
          ],
        },
        {
          id: 'skip',
          label: 'Skip it',
          effects: [
            { stats: { happiness: 1, health: -2 }, log: 'You skipped tryouts and became a scholar of the bleachers.', logTone: 'neutral', logIcon: '🪑' },
          ],
        },
      ],
    }),
  },
  {
    id: 'party',
    weight: (s) => (s.age >= 15 && s.age <= 17 ? 5 : 0),
    build: () => ({
      id: uid(),
      title: 'House party',
      body: 'Someone’s parents are “definitely out of town.” The playlist is chaotic. You have a curfew and a reputation to consider.',
      choices: [
        {
          id: 'stay',
          label: 'Stay late',
          effects: [
            { stats: { happiness: 10, smarts: -3, health: -4 }, log: 'You stayed at a house party until the playlist looped and the chips were theoretical.', logTone: 'good', logIcon: '🎉' },
          ],
        },
        {
          id: 'dance',
          label: 'Dance, then leave',
          effects: [
            { stats: { happiness: 6, looks: 2 }, log: 'You danced, said goodbye at a respectable hour, and slept like a professional.', logTone: 'good', logIcon: '🎉' },
          ],
        },
        {
          id: 'home',
          label: 'Go home',
          effects: [
            { stats: { happiness: -2, smarts: 3, karma: 2 }, log: 'You went home. Your pillow congratulated you. Your group chat did not.', logTone: 'neutral', logIcon: '🏠' },
          ],
        },
      ],
    }),
  },
  {
    id: 'driving_exam',
    once: true,
    weight: (s) => (!s.flags.includes('license') && (s.age === 16 || s.age === 17) ? 12 : 0),
    build: () => ({
      id: uid(),
      title: 'The driving test',
      body: 'A stranger with a clipboard sits in your passenger seat and writes down your personality in real time.',
      choices: [
        {
          id: 'careful',
          label: 'Drive like a librarian',
          effects: [
            { milestone: 'license', stats: { smarts: 3, happiness: 8 }, log: 'You passed your driving test. The open road is now a liability and a joy.', logTone: 'good', logIcon: '🚗' },
          ],
        },
        {
          id: 'cool',
          label: 'Impress the examiner',
          effects: chance(0.55)
            ? [
                { milestone: 'license', stats: { looks: 3, happiness: 10 }, log: 'You passed with unnecessary flair. The examiner did not smile. That was the smile.', logTone: 'good', logIcon: '🚗' },
              ]
            : [
                { stats: { happiness: -8, looks: -2 }, log: 'You failed the driving test by treating a stop sign as a suggestion.', logTone: 'bad', logIcon: '🚗' },
              ],
        },
      ],
    }),
  },
  {
    id: 'found_wallet',
    weight: (s) => (s.age >= 10 ? 3 : 0),
    build: () => {
      const amount = randInt(40, 280)
      return {
        id: uid(),
        title: 'Lost and found',
        body: `A wallet on the sidewalk. Cash still inside. A grocery card. A photo of a dog wearing sunglasses.`,
        choices: [
          {
            id: 'return',
            label: 'Turn it in',
            effects: [
              { karma: 12, stats: { happiness: 6 }, log: 'You returned a lost wallet. The owner cried a little. The dog photo deserved that.', logTone: 'good', logIcon: '👛' },
            ],
          },
          {
            id: 'keep',
            label: `Keep the cash (${amount})`,
            effects: [
              { money: amount, karma: -14, stats: { happiness: 2 }, log: 'You kept a stranger’s cash and spent the week waiting for cosmic payback.', logTone: 'bad', logIcon: '👛' },
            ],
          },
        ],
      }
    },
  },
  {
    id: 'viral',
    weight: (s) => (s.age >= 16 && s.age <= 45 && s.stats.looks > 55 ? 3 : 0),
    build: () => ({
      id: uid(),
      title: 'The algorithm',
      body: 'A fifteen-second clip of you doing something ordinary — walking, laughing, burning toast — starts traveling without your permission.',
      choices: [
        {
          id: 'lean',
          label: 'Lean into it',
          effects: [
            { fame: 18, stats: { happiness: 6, looks: 4 }, log: 'You leaned into a viral moment and answered comments like a tiny mayor.', logTone: 'good', logIcon: '📱' },
          ],
        },
        {
          id: 'hide',
          label: 'Delete everything',
          effects: [
            { fame: -5, stats: { happiness: 1 }, log: 'You deleted the clip. The internet kept three copies anyway.', logTone: 'neutral', logIcon: '📱' },
          ],
        },
      ],
    }),
  },
  {
    id: 'investment',
    weight: (s) => (s.age >= 24 && s.money > 8000 ? 4 : 0),
    build: () => ({
      id: uid(),
      title: 'A hot tip',
      body: 'A cousin of a coworker of a guy at the gym says this is “can’t miss.” Charts are involved. The charts are colorful.',
      choices: [
        {
          id: 'invest',
          label: 'Invest $3,000',
          effects: chance(0.48)
            ? [
                { money: 5200, stats: { happiness: 8, smarts: 2 }, log: 'A dubious investment actually paid off. You practiced a humble face in the mirror.', logTone: 'good', logIcon: '📈' },
              ]
            : [
                { money: -3000, stats: { happiness: -10, smarts: 3 }, log: 'You invested in a sure thing. The sure thing moved to another country.', logTone: 'bad', logIcon: '📉' },
              ],
        },
        {
          id: 'pass',
          label: 'Keep your money',
          effects: [
            { stats: { smarts: 2 }, log: 'You declined a hot tip and kept $3,000 on speaking terms with you.', logTone: 'neutral', logIcon: '💰' },
          ],
        },
      ],
    }),
  },
  {
    id: 'layoff',
    weight: (s) => (s.job && s.age >= 22 ? 3 : 0),
    build: (s) => ({
      id: uid(),
      title: 'Restructuring',
      body: `A meeting that should have been an email becomes an email that should have been honesty. ${s.job?.company ?? 'Work'} is “making changes.”`,
      choices: [
        {
          id: 'fight',
          label: 'Argue for your job',
          effects: chance(0.4 + s.job!.performance / 200)
            ? [
                { performance: 8, stats: { happiness: 4 }, log: 'You survived a layoff round by listing every fire you have put out this year.', logTone: 'good', logIcon: '💼' },
              ]
            : [
                { job: 'quit', stats: { happiness: -16, health: -4 }, log: 'You were laid off. The plant in the office was allowed to stay. Rude.', logTone: 'bad', logIcon: '💼' },
              ],
        },
        {
          id: 'severance',
          label: 'Take the packet',
          effects: [
            { job: 'quit', money: Math.round((s.job?.salary ?? 0) * 0.15), stats: { happiness: -8 }, log: 'You took a severance packet and a box of binder clips for the road.', logTone: 'bad', logIcon: '💼' },
          ],
        },
      ],
    }),
  },
  {
    id: 'coworker',
    weight: (s) => (s.job ? 5 : 0),
    build: () => ({
      id: uid(),
      title: 'Credit where it is not due',
      body: 'A coworker presents your idea with the confidence of a person who has never met a footnote.',
      choices: [
        {
          id: 'callout',
          label: 'Say it was yours',
          effects: [
            { performance: 6, stats: { happiness: 2 }, karma: 2, log: 'You claimed your idea in the meeting. Silence. Then a very small nod.', logTone: 'good', logIcon: '💼' },
          ],
        },
        {
          id: 'let',
          label: 'Let it go',
          effects: [
            { performance: -4, stats: { happiness: -6 }, karma: 4, log: 'You let a coworker steal the spotlight and imagined them tripping on a power cord.', logTone: 'bad', logIcon: '💼' },
          ],
        },
      ],
    }),
  },
  {
    id: 'neighbor',
    weight: (s) => (s.age >= 20 ? 4 : 0),
    build: () => ({
      id: uid(),
      title: 'The wall',
      body: 'Your neighbor has discovered drums, or possibly a sport that requires yelling at midnight.',
      choices: [
        {
          id: 'nice',
          label: 'Ask nicely',
          effects: [
            { karma: 4, stats: { happiness: 3 }, log: 'You asked a neighbor to keep it down. They apologized with cookies of uncertain origin.', logTone: 'good', logIcon: '🏠' },
          ],
        },
        {
          id: 'war',
          label: 'Retaliate at dawn',
          effects: [
            { karma: -6, stats: { happiness: 5, health: -2 }, log: 'You started a noise war. Nobody won. The building lost.', logTone: 'bad', logIcon: '🏠' },
          ],
        },
      ],
    }),
  },
  {
    id: 'back_pain',
    weight: (s) => (s.age >= 36 ? 5 : 0),
    build: () => ({
      id: uid(),
      title: 'A betrayal',
      body: 'You picked up a grocery bag like a person who has never had a spine. The spine has notes.',
      choices: [
        {
          id: 'stretch',
          label: 'Stretch and complain',
          effects: [
            { stats: { health: -6, happiness: -3 }, log: 'Your back filed a complaint. You stretched on the floor like a confused cat.', logTone: 'bad', logIcon: '🦴' },
          ],
        },
        {
          id: 'doc',
          label: 'See someone about it',
          effects: [
            { money: -180, stats: { health: 4, happiness: -1 }, log: 'You paid a professional to confirm that yes, you are getting older.', logTone: 'neutral', logIcon: '🩺' },
          ],
        },
      ],
    }),
  },
  {
    id: 'midlife',
    once: true,
    weight: (s) => (s.age >= 40 && s.age <= 52 ? 7 : 0),
    build: () => ({
      id: uid(),
      title: 'The mirror',
      body: 'A quiet afternoon arrives with a question: is this the life, or the rehearsal? Your calendar is full. Your curiosity is louder.',
      choices: [
        {
          id: 'hobby',
          label: 'Start a ridiculous hobby',
          effects: [
            { stats: { happiness: 12, health: 3 }, money: -400, log: 'You survived a midlife wobble by picking up a hobby that required goggles.', logTone: 'good', logIcon: '🪞' },
          ],
        },
        {
          id: 'trip',
          label: 'Book a solo trip',
          effects: [
            { stats: { happiness: 14, smarts: 3 }, money: -1800, log: 'You booked a solo trip and sent postcards to people who still use mailboxes.', logTone: 'good', logIcon: '✈️' },
          ],
        },
        {
          id: 'stay',
          label: 'Double down on routine',
          effects: [
            { stats: { happiness: -4, smarts: 2 }, log: 'You met a midlife crisis with spreadsheets. The spreadsheets held.', logTone: 'neutral', logIcon: '🪞' },
          ],
        },
      ],
    }),
  },
  {
    id: 'partner_fight',
    weight: (s) => (s.people.some((p) => p.relation === 'partner' && p.alive) ? 6 : 0),
    build: (s) => {
      const partner = s.people.find((p) => p.relation === 'partner' && p.alive)!
      return {
        id: uid(),
        title: 'The dishes',
        body: `${partner.name} has feelings about the sink. You have feelings about the way those feelings were announced.`,
        choices: [
          {
            id: 'apologize',
            label: 'Apologize first',
            effects: [
              { person: { id: partner.id, closeness: 8 }, stats: { happiness: 4 }, log: `You apologized to ${partner.name} before the argument grew a second act.`, logTone: 'good', logIcon: '❤️' },
            ],
          },
          {
            id: 'double',
            label: 'Die on this hill',
            effects: [
              { person: { id: partner.id, closeness: -14 }, stats: { happiness: -8 }, log: `You and ${partner.name} had a fight about dishes that was not about dishes.`, logTone: 'bad', logIcon: '💔' },
            ],
          },
        ],
      }
    },
  },
  {
    id: 'partner_trip',
    weight: (s) => (s.people.some((p) => p.relation === 'partner' && p.alive && p.closeness > 50) ? 4 : 0),
    build: (s) => {
      const partner = s.people.find((p) => p.relation === 'partner' && p.alive)!
      return {
        id: uid(),
        title: 'Weekend away',
        body: `${partner.name} found a cabin that looks like a catalog and costs like a medical bill. There is a lake. There is no Wi‑Fi. That is the point, allegedly.`,
        choices: [
          {
            id: 'go',
            label: 'Go',
            effects: [
              { money: -900, person: { id: partner.id, closeness: 12 }, stats: { happiness: 12, health: 3 }, log: `You and ${partner.name} disappeared to a cabin and remembered why you like each other.`, logTone: 'good', logIcon: '❤️' },
            ],
          },
          {
            id: 'raincheck',
            label: 'Not this year',
            effects: [
              { person: { id: partner.id, closeness: -6 }, stats: { happiness: -3 }, log: `You postponed a trip with ${partner.name}. The lake remained unimpressed.`, logTone: 'bad', logIcon: '🌧️' },
            ],
          },
        ],
      }
    },
  },
  {
    id: 'partner_hours',
    weight: (s) =>
      s.people.some((p) => p.relation === 'partner' && p.alive && p.job && p.job !== 'Retired') && s.jailYears <= 0
        ? 5
        : 0,
    build: (s) => {
      const partner = s.people.find((p) => p.relation === 'partner' && p.alive && p.job && p.job !== 'Retired')!
      return {
        id: uid(),
        title: 'Late shift',
        body: `${partner.name} is drowning in ${partner.job?.toLowerCase() ?? 'work'} hours and asks if you can hold the rest of life together until the busy season ends. The busy season does not end.`,
        choices: [
          {
            id: 'cover',
            label: 'Cover the home front',
            effects: [
              {
                person: { id: partner.id, closeness: 8 },
                stats: { happiness: 2, health: -2 },
                log: `You covered chores while ${partner.name} worked late. Romance, but with laundry.`,
                logTone: 'good',
                logIcon: '❤️',
              },
            ],
          },
          {
            id: 'resent',
            label: 'Keep score',
            effects: [
              {
                person: { id: partner.id, closeness: -8 },
                stats: { happiness: -6 },
                log: `You kept score of ${partner.name}'s late nights. The score was unkind.`,
                logTone: 'bad',
                logIcon: '💔',
              },
            ],
          },
        ],
      }
    },
  },
  {
    id: 'wants_kids',
    once: true,
    weight: (s) => {
      const partner = s.people.find((p) => p.relation === 'partner' && p.alive)
      const kids = s.people.filter((p) => p.relation === 'child').length
      return partner && kids === 0 && s.age >= 25 && s.age <= 42 ? 6 : 0
    },
    build: (s) => {
      const partner = s.people.find((p) => p.relation === 'partner' && p.alive)!
      return {
        id: uid(),
        title: 'A bigger table',
        body: `${partner.name} brings it up gently, then less gently. A child. Your life, plus one, plus sleeplessness, plus a name debate that could last months.`,
        choices: [
          {
            id: 'yes',
            label: 'Let us try',
            effects: [
              { special: 'haveChild', person: { id: partner.id, closeness: 10 }, log: `You and ${partner.name} decided to grow the family.`, logTone: 'special', logIcon: '👶' },
            ],
          },
          {
            id: 'notyet',
            label: 'Not yet',
            effects: [
              { person: { id: partner.id, closeness: -8 }, stats: { happiness: -4 }, log: `${partner.name} wanted kids. You asked the universe for a little more time.`, logTone: 'neutral', logIcon: '❤️' },
            ],
          },
        ],
      }
    },
  },
  {
    id: 'old_friend',
    weight: (s) => (s.age >= 22 ? 3 : 0),
    build: () => ({
      id: uid(),
      title: 'A name from before',
      body: 'A message arrives from someone who knew you when your haircut was a dare. Coffee is proposed. History is implied.',
      choices: [
        {
          id: 'coffee',
          label: 'Get coffee',
          effects: [
            { special: 'newFriend', stats: { happiness: 8 }, log: 'You reconnected with an old friend and skipped the small talk like professionals.', logTone: 'good', logIcon: '☕' },
          ],
        },
        {
          id: 'leave',
          label: 'Leave it in the past',
          effects: [
            { stats: { happiness: -2 }, log: 'You let an old friendship stay archived. Some drafts are meant to be drafts.', logTone: 'neutral', logIcon: '📱' },
          ],
        },
      ],
    }),
  },
  {
    id: 'garden',
    weight: (s) => (s.age >= 60 ? 6 : 0),
    build: () => ({
      id: uid(),
      title: 'The tomatoes',
      body: 'A patch of dirt offers you a second career: arguing with weather and apologizing to plants.',
      choices: [
        {
          id: 'plant',
          label: 'Start a garden',
          effects: [
            { stats: { happiness: 10, health: 6 }, log: 'You started a garden. The tomatoes are late, like everyone else.', logTone: 'good', logIcon: '🍅' },
          ],
        },
        {
          id: 'pots',
          label: 'Buy a single herb',
          effects: [
            { stats: { happiness: 4 }, money: -12, log: 'You bought a basil plant and named it, which is how it begins.', logTone: 'good', logIcon: '🌿' },
          ],
        },
      ],
    }),
  },
  {
    id: 'hospital_scare',
    weight: (s) => (s.stats.health < 38 || s.age > 72 ? 5 : 0),
    build: () => ({
      id: uid(),
      title: 'A long beep',
      body: 'Fluorescent lights. A gown with no dignity. Someone says “we just want to be careful,” which is never the sentence you wanted.',
      choices: [
        {
          id: 'follow',
          label: 'Follow every instruction',
          effects: [
            { money: -600, stats: { health: 14, happiness: -6 }, log: 'You spent time in a hospital and came home with a new respect for naps.', logTone: 'neutral', logIcon: '🏥' },
          ],
        },
        {
          id: 'leave',
          label: 'Check yourself out',
          effects: [
            { stats: { health: -12, happiness: 2 }, log: 'You left the hospital against polite advice and tried to outwalk a diagnosis.', logTone: 'bad', logIcon: '🏥' },
          ],
        },
      ],
    }),
  },
  {
    id: 'jury',
    weight: (s) => (s.age >= 21 && s.age <= 70 ? 2 : 0),
    build: () => ({
      id: uid(),
      title: 'Civic duty',
      body: 'A letter insists you are needed for democracy, snacks, and sitting very still while lawyers say “objection” at furniture.',
      choices: [
        {
          id: 'serve',
          label: 'Serve',
          effects: [
            { karma: 6, stats: { smarts: 3, happiness: -2 }, money: 80, log: 'You served on a jury and learned that “brief” is a legal term, not a time estimate.', logTone: 'neutral', logIcon: '⚖️' },
          ],
        },
        {
          id: 'excuse',
          label: 'Try to get out of it',
          effects: [
            { karma: -3, stats: { happiness: 3 }, log: 'You tried to dodge jury duty. The letter had heard that one before.', logTone: 'neutral', logIcon: '⚖️' },
          ],
        },
      ],
    }),
  },
  {
    id: 'court',
    weight: (s) => (s.criminalRecord >= 2 && s.age >= 18 && s.jailYears <= 0 ? 6 : 0),
    build: (s) => ({
      id: uid(),
      title: 'A date with a bench',
      body: `Your record has ${s.criminalRecord} mark${s.criminalRecord === 1 ? '' : 's'} and a room with bad coffee wants a conversation. A person in a robe already looks tired of you.`,
      choices: [
        {
          id: 'lawyer',
          label: 'Bring a lawyer',
          hint: '$3,200',
          effects: [
            { money: -3200, criminal: -1, stats: { happiness: 2 }, log: 'You brought a lawyer to court. One mark wandered off the paperwork.', logTone: 'good', logIcon: '⚖️' },
          ],
        },
        {
          id: 'honest',
          label: 'Tell an honest story',
          effects: [
            { karma: 6, stats: { happiness: -2 }, log: 'You told the bench the truth. It did not throw a parade, but it listened.', logTone: 'neutral', logIcon: '⚖️' },
          ],
        },
        {
          id: 'mouth',
          label: 'Talk back',
          effects: [
            { criminal: 1, jail: 1, stats: { happiness: -10 }, log: 'You talked back in court. The bench found that educational.', logTone: 'bad', logIcon: '🚨' },
          ],
        },
      ],
    }),
  },
  {
    id: 'reunion',
    weight: (s) => (s.age >= 28 && s.age <= 55 ? 3 : 0),
    build: () => ({
      id: uid(),
      title: 'Name tags',
      body: 'A gym full of people who peaked, reinvented, or simply continued. Someone still uses a nickname you buried in 11th grade.',
      choices: [
        {
          id: 'go',
          label: 'Go and mingle',
          effects: [
            { stats: { happiness: 6, looks: 2 }, fame: 2, log: 'You went to a reunion, survived the name tags, and collected three new rumors.', logTone: 'good', logIcon: '🎈' },
          ],
        },
        {
          id: 'skip',
          label: 'Skip it',
          effects: [
            { stats: { happiness: 1 }, log: 'You skipped the reunion and let the group photos remain a mystery.', logTone: 'neutral', logIcon: '🎈' },
          ],
        },
      ],
    }),
  },
  {
    id: 'heatwave',
    weight: () => 2,
    build: () => ({
      id: uid(),
      title: 'The air is soup',
      body: 'The weather has opinions. The opinions are hot. Ice is a personality trait.',
      choices: [
        {
          id: 'inside',
          label: 'Hide indoors',
          effects: [
            { stats: { health: 2, happiness: -1 }, log: 'A heatwave turned you into indoor furniture with opinions.', logTone: 'neutral', logIcon: '🌡️' },
          ],
        },
        {
          id: 'hero',
          label: 'Go about your day anyway',
          effects: [
            { stats: { health: -8, happiness: 2, looks: -2 }, log: 'You defied a heatwave and melted in public, which is a kind of honesty.', logTone: 'bad', logIcon: '🌡️' },
          ],
        },
      ],
    }),
  },
  {
    id: 'school_friend',
    weight: (s) => (s.age >= 6 && s.age <= 16 && s.education.stage === 'school' ? 6 : 0),
    build: (s) => {
      const friend = makeFriend(s.age)
      return {
        id: uid(),
        title: 'A seat saved',
        body: `${friend.name} dumps a backpack next to yours like the chair was always yours together.`,
        choices: [
          {
            id: 'yes',
            label: 'Be friends',
            effects: [
              { addPerson: friend, stats: { happiness: 8 }, log: `You and ${friend.name} became friends.`, logTone: 'good', logIcon: '🤝' },
            ],
          },
          {
            id: 'shy',
            label: 'Stay quiet',
            effects: [{ stats: { happiness: -2 }, log: 'You kept your backpack zipped and your circle small.', logTone: 'neutral', logIcon: '🎒' }],
          },
        ],
      }
    },
  },
  {
    id: 'side_hustle',
    weight: (s) => (s.age >= 19 && s.age <= 50 && s.jailYears <= 0 ? 4 : 0),
    build: () => ({
      id: uid(),
      title: 'After hours',
      body: 'A weekend gig appears: teaching a skill you half have, to people who half listen.',
      choices: [
        {
          id: 'take',
          label: 'Take the work',
          effects: [
            { money: randInt(400, 1800), stats: { happiness: -2, smarts: 2 }, log: 'You picked up a side hustle and learned the price of Saturdays.', logTone: 'good', logIcon: '💼' },
          ],
        },
        {
          id: 'pass',
          label: 'Keep the weekend',
          effects: [{ stats: { happiness: 3 }, log: 'You declined extra work and let Saturday remain a country.', logTone: 'neutral', logIcon: '🛋️' }],
        },
      ],
    }),
  },
  {
    id: 'fame_offer',
    weight: (s) => (s.fame >= 20 && s.age >= 16 ? 3 : 0),
    build: () => ({
      id: uid(),
      title: 'A brand deal',
      body: 'Someone wants your face next to a bottle that claims to be water, but ambitious.',
      choices: [
        {
          id: 'yes',
          label: 'Take the money',
          effects: [
            { money: 2400, fame: 8, karma: -2, stats: { happiness: 4 }, log: 'You endorsed a bottle. Your reflection practiced a sincere nod.', logTone: 'good', logIcon: '📱' },
          ],
        },
        {
          id: 'no',
          label: 'Decline',
          effects: [{ karma: 4, stats: { happiness: 1 }, log: 'You declined a brand deal and kept your face off the bottle.', logTone: 'neutral', logIcon: '📱' }],
        },
      ],
    }),
  },
  {
    id: 'blackout',
    weight: (s) => (s.age >= 8 ? 2 : 0),
    build: () => ({
      id: uid(),
      title: 'The lights go',
      body: 'The city holds its breath. Candles become currency. Neighbors become people again.',
      choices: [
        {
          id: 'help',
          label: 'Check on neighbors',
          effects: [
            { karma: 8, stats: { happiness: 5 }, log: 'A blackout turned you into a hallway diplomat with a flashlight.', logTone: 'good', logIcon: '🕯️' },
          ],
        },
        {
          id: 'sleep',
          label: 'Go to bed early',
          effects: [{ stats: { health: 4, happiness: 2 }, log: 'You treated the blackout as a permission slip for sleep.', logTone: 'good', logIcon: '😴' }],
        },
      ],
    }),
  },
  {
    id: 'sibling_borrow',
    weight: (s) => (s.people.some((p) => p.relation === 'sibling' && p.alive) && s.age >= 8 ? 4 : 0),
    build: (s) => {
      const sib = s.people.find((p) => p.relation === 'sibling' && p.alive)!
      return {
        id: uid(),
        title: 'A sibling tax',
        body: `${sib.name} wants something of yours and has prepared a speech about fairness that would not survive a courtroom.`,
        choices: [
          {
            id: 'share',
            label: 'Share',
            effects: [
              { person: { id: sib.id, closeness: 10 }, stats: { happiness: 3 }, karma: 3, log: `You let ${sib.name} borrow the thing. Possession became a rumor.`, logTone: 'good', logIcon: '🧑' },
            ],
          },
          {
            id: 'no',
            label: 'Absolutely not',
            effects: [
              { person: { id: sib.id, closeness: -8 }, stats: { happiness: -2 }, log: `You told ${sib.name} no. The house learned a new slamming speed.`, logTone: 'bad', logIcon: '🚪' },
            ],
          },
        ],
      }
    },
  },
  {
    id: 'festival',
    weight: (s) => (s.age >= 6 ? 3 : 0),
    build: (s) => ({
      id: uid(),
      title: 'A local festival',
      body: `${s.city} throws a festival. There is music, fried things on sticks, and a parade that is late on purpose.`,
      choices: [
        {
          id: 'go',
          label: 'Go',
          effects: [
            { stats: { happiness: 8, looks: 1 }, money: -25, log: `You went to a festival in ${s.city} and came home glittering.`, logTone: 'good', logIcon: '🎉' },
          ],
        },
        {
          id: 'skip',
          label: 'Stay home',
          effects: [{ stats: { happiness: -1 }, log: 'You skipped the festival and heard it through the walls.', logTone: 'neutral', logIcon: '🏠' }],
        },
      ],
    }),
  },
  {
    id: 'scholarship',
    once: true,
    weight: (s) => (s.age >= 17 && s.age <= 19 && s.education.gpa >= 3.6 ? 10 : 0),
    build: (s) => ({
      id: uid(),
      title: 'A letter on thick paper',
      body: `Your GPA sits at ${s.education.gpa.toFixed(1)}. Someone with a fountain pen thinks that is worth money.`,
      choices: [
        {
          id: 'take',
          label: 'Accept the scholarship',
          effects: [
            { money: 8000, stats: { happiness: 10, smarts: 2 }, log: 'You accepted a scholarship. The future got slightly less expensive.', logTone: 'special', logIcon: '🎓' },
          ],
        },
        {
          id: 'pride',
          label: 'Turn it down',
          effects: [{ karma: 4, stats: { happiness: 2 }, log: 'You turned down a scholarship and called it principle, which is a luxury.', logTone: 'neutral', logIcon: '🎓' }],
        },
      ],
    }),
  },
  {
    id: 'roommate',
    once: true,
    weight: (s) => (s.age >= 18 && s.age <= 28 && s.flags.includes('movedOut') && s.jailYears <= 0 ? 5 : 0),
    build: () => ({
      id: uid(),
      title: 'The extra key',
      body: 'A roommate candidate arrives with a plant, a speaker, and opinions about dishes.',
      choices: [
        {
          id: 'yes',
          label: 'Split the rent',
          effects: [
            { special: 'newFriend', money: 1800, stats: { happiness: 4 }, log: 'You got a roommate. The fridge became a diplomatic zone.', logTone: 'good', logIcon: '🔑' },
          ],
        },
        {
          id: 'no',
          label: 'Keep it solo',
          effects: [{ stats: { happiness: 1 }, log: 'You kept the apartment to yourself and the echo.', logTone: 'neutral', logIcon: '🏠' }],
        },
      ],
    }),
  },
]

export function collectYearEvents(state: GameState): QueuedEvent[] {
  const queued: QueuedEvent[] = []
  const used = new Set<string>()

  for (const b of BUILDERS) {
    if (b.once && state.flags.includes(b.id)) continue
    if (!b.guaranteed) continue
    if (b.weight(state) <= 0) continue
    queued.push(tag(b.build(state), b))
    used.add(b.id)
  }

  if (state.jailYears > 0) {
    if (chance(0.55)) {
      queued.push({
        id: uid(),
        title: 'Inside',
        body: 'The year is trays, counts, and a window that does not open far enough.',
        choices: [
          {
            id: 'read',
            label: 'Read whatever they allow',
            effects: [{ stats: { smarts: 3, happiness: -2 }, log: 'You read until the pages smelled like the room.', logTone: 'neutral', logIcon: '🔒' }],
          },
          {
            id: 'yard',
            label: 'Walk the yard',
            effects: [{ stats: { health: 3, happiness: -1 }, log: 'You walked the yard and counted the same crack in the concrete.', logTone: 'neutral', logIcon: '🔒' }],
          },
        ],
      })
    }
    return queued
  }

  const pool = BUILDERS.filter((b) => {
    if (used.has(b.id)) return false
    if (b.guaranteed) return false
    if (b.once && state.flags.includes(b.id)) return false
    return b.weight(state) > 0
  }).map((b) => ({ item: b, w: b.weight(state) }))

  const first = weightedPick(pool)
  if (first) {
    queued.push(tag(first.build(state), first))
    used.add(first.id)
  }

  if (chance(0.42)) {
    const secondPool = pool.filter((p) => !used.has(p.item.id))
    const second = weightedPick(secondPool)
    if (second) queued.push(tag(second.build(state), second))
  }

  return queued
}

function tag(event: QueuedEvent, builder: Builder): QueuedEvent {
  const milestone = builder.once ? builder.id : undefined
  if (!milestone) return event
  return {
    ...event,
    choices: event.choices.map((c) => ({
      ...c,
      effects: [{ milestone }, ...c.effects],
    })),
  }
}

export function makeFriend(ageHint?: number): Omit<Person, 'id'> {
  const gender = randomGender()
  return {
    name: firstName(gender),
    gender,
    age: ageHint ?? randInt(18, 45),
    relation: 'friend',
    closeness: randInt(35, 70),
    alive: true,
  }
}
