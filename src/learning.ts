import { equivalentSpellings, spellingMatches } from './spelling'
import { byExam, byPos, casefold, entries, examInfo, lookup, type Exam, type Word } from './bank'

export const modes = ['meaning', 'reverse', 'listen', 'spelling', 'cloze', 'mixed'] as const
export type Mode = (typeof modes)[number]
export type Exercise = Exclude<Mode, 'mixed'>
export const scopes = ['daily', 'saved', 'missed', 'due', 'retry', 'selection', 'corrected'] as const
export type Scope = (typeof scopes)[number]
export const groupSizes = [5, 10, 20, 30, 50] as const
export const goals = [5, 10, 20, 30, 50, 100] as const
export type Settings = {
  book: Exam
  mode: Mode
  theme: 'light' | 'dark'
  locale: 'zh' | 'en'
  size: number
  goal: number
  speed: number
  autoplay: boolean
  advance: boolean
}
export interface Answer {
  word: string
  mode: Exercise
  given: string | null
  correct: boolean
  helped: boolean
}
export type Round = {
  scope: Scope
  book: Exam
  seed: number
  mode: Mode
  ids: string[]
  index: number
  answers: Answer[]
  helped: boolean
}
export type Memory = {
  attempts: number
  misses: number
  level: number
  last: number
  due: number
  missed: boolean
}
export type Day = { attempts: number; hits: number; ids: string[] }
export type Learner = {
  version: 1
  settings: Settings
  saved: string[]
  memory: Record<string, Memory>
  days: Record<string, Day>
  rounds: Partial<Record<Exam, Round>>
  extra: Round | null
}
export const firstSettings: Settings = {
  book: 'cet4',
  mode: 'meaning',
  theme: 'light',
  locale: 'zh',
  size: 20,
  goal: 20,
  speed: 1,
  autoplay: false,
  advance: false,
}

const pad = (n: number) => String(n).padStart(2, '0')
export function dayKey(time = Date.now()) {
  const d = new Date(time)
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
}
export function startOfDay(time: number, offset = 0) {
  const d = new Date(time)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset).getTime()
}
export function countStreak(days: Learner['days'], now = Date.now()) {
  let n = 0
  const offset = days[dayKey(now)] ? 0 : -1
  while (days[dayKey(startOfDay(now, offset - n))]?.attempts) n++
  return n
}
export const mastered = (m?: Memory) => !!m && m.level >= 3
export const isDue = (m: Memory | undefined, now = Date.now()) => !!m && m.due <= now
export const intervalDays = [0, 1, 3, 7, 14, 30, 60]
export function grade(memory: Memory | undefined, correct: boolean, helped: boolean, time: number): Memory {
  const lastLevel = memory?.level ?? 0
  let level = lastLevel,
    due = memory?.due ?? time
  if (!correct) {
    level = 0
    due = time + 10 * 60000
  } else if (helped) {
    level = Math.min(2, lastLevel)
    due = startOfDay(time, 1)
  } else if (!lastLevel || due <= time) {
    // Repeating today's assessment early must not earn multiple review intervals.
    level = Math.min(lastLevel + 1, intervalDays.length - 1)
    due = startOfDay(time, intervalDays[level])
  }
  return {
    attempts: (memory?.attempts ?? 0) + 1,
    misses: (memory?.misses ?? 0) + Number(!correct),
    last: time,
    level,
    due,
    missed: !correct || (helped && !!memory?.missed),
  }
}

export function freshLearner(): Learner {
  const profile: Learner = {
    version: 1,
    settings: { ...firstSettings },
    memory: {},
    days: {},
    saved: [],
    rounds: {},
    extra: null,
  }
  return selectBook(profile, profile.settings.book)
}

export const getRound = (p: Learner): Round => p.extra ?? p.rounds[p.settings.book]!
export function setRound(p: Learner, round: Round): Learner {
  return round.scope === 'daily'
    ? { ...p, rounds: { ...p.rounds, [round.book]: round }, extra: null }
    : { ...p, extra: round }
}

function randomFor(seed: number) {
  let value = seed >>> 0 || 1
  return () => {
    value ^= value << 13
    value ^= value >>> 17
    value ^= value << 5
    return (value >>> 0) / 4294967296
  }
}
const randomSeed = () => Math.floor(Math.random() * 2147483646) + 1
export function shuffle<T>(list: T[], random: () => number) {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function dueList(memory: Learner['memory'], time = Date.now()) {
  return Object.keys(memory)
    .filter((id) => isDue(memory[id], time))
    .sort((a, b) => memory[a].due - memory[b].due)
}
export function reviewList(memory: Learner['memory'], unresolved = true) {
  return Object.keys(memory)
    .filter((id) => memory[id].misses > 0 && memory[id].missed === unresolved)
    .sort((a, b) => memory[b].last - memory[a].last)
}

function draw(
  p: Learner,
  book: Exam,
  mode: Mode,
  size: number,
  seed: number,
  exclude: string[] = [],
  time = Date.now(),
): string[] {
  const random = randomFor(seed)
  const used = new Set(exclude)
  const all = byExam[book].filter((e) => !used.has(e.word) && (mode !== 'cloze' || e.sentence))
  const due = all
    .filter((e) => isDue(p.memory[e.word], time))
    .sort((a, b) => p.memory[a.word].due - p.memory[b.word].due)
  const fresh = all.filter((e) => !p.memory[e.word])
  const first = examInfo[book].first
  const lead = fresh.find((e) => e.word === first)
  // Start each exam with a curated lesson. Mix example-rich questions with the larger bank.
  const targeted = shuffle(
    fresh.filter((e) => e.topic === book && e !== lead),
    random,
  )
  const core = shuffle(
    fresh.filter((e) => e.phrase && e !== lead && e.topic !== book),
    random,
  )
  const rest = fresh.filter((e) => !e.phrase && e !== lead)
  const withExamples = shuffle(rest.filter((e) => e.sentence).slice(0, 250), random)
  const vocabulary = shuffle(rest.filter((e) => !e.sentence).slice(0, 250), random)
  const interleaved: Word[] = []
  while (interleaved.length < size && (withExamples.length || vocabulary.length)) {
    const bucket =
      (interleaved.length % 3 === 2 && vocabulary.length) || !withExamples.length ? vocabulary : withExamples
    interleaved.push(bucket.pop()!)
  }
  const lesson = lead ? [lead] : []
  // Mix test-specific vocabulary with transferable academic and everyday words.
  while (lesson.length < size && (targeted.length || core.length)) {
    const next = targeted.length && (lesson.length % 3 !== 0 || !core.length) ? targeted : core
    lesson.push(next.pop()!)
  }
  lesson.push(...interleaved)
  const result = due.slice(0, Math.max(Math.ceil(size * 0.5), size - lesson.length))
  for (const entry of lesson) {
    if (result.length >= size) break
    result.push(entry)
  }
  if (result.length < size) {
    const chosen = new Set(result)
    const rest = all
      .filter((e) => !chosen.has(e))
      .sort((a, b) => (p.memory[a.word]?.last ?? 0) - (p.memory[b.word]?.last ?? 0))
    result.push(...rest.slice(0, size - result.length))
  }
  return result.slice(0, size).map((e) => e.word)
}
export function daily(p: Learner, book = p.settings.book, time = Date.now()): Round {
  const seed = randomSeed()
  const mode = p.settings.mode
  return {
    scope: 'daily',
    book,
    mode,
    seed,
    ids: draw(p, book, mode, p.settings.size, seed, [], time),
    answers: [],
    index: 0,
    helped: false,
  }
}
export function selectBook(p: Learner, book: Exam): Learner {
  const next = {
    ...p,
    settings: { ...p.settings, book, mode: p.rounds[book]?.mode ?? p.settings.mode },
    extra: null,
  }
  const existing = p.rounds[book]
  return setRound(next, existing && existing.index < existing.ids.length ? existing : daily(next, book))
}
export function custom(
  p: Learner,
  ids: string[],
  scope: Exclude<Scope, 'daily'>,
  mode: Mode = p.settings.mode,
): Learner {
  if (!ids.length) return p
  const seed = randomSeed()
  const unique = [...new Set(ids)]
  const order =
    scope === 'saved' || scope === 'retry' || scope === 'corrected'
      ? shuffle(unique, randomFor(seed))
      : unique
  const set = order.slice(0, p.settings.size)
  const useMode = mode === 'cloze' && !set.every((id) => lookup(id).sentence) ? 'meaning' : mode
  return {
    ...p,
    extra: {
      scope,
      book: p.settings.book,
      mode: useMode,
      ids: set,
      seed,
      index: 0,
      answers: [],
      helped: false,
    },
  }
}
export function changeMode(p: Learner, mode: Mode) {
  const round = getRound(p)
  let ids = round.ids
  if (mode === 'cloze') {
    const pending = ids.slice(round.answers.length)
    const keep = ids.slice(0, round.answers.length).concat(pending.filter((id) => lookup(id).sentence))
    if (keep.length < ids.length) {
      if (round.scope !== 'daily') return p
      ids = keep.concat(draw(p, round.book, mode, ids.length - keep.length, round.seed, keep))
    }
  }
  const next = round.scope === 'daily' ? { ...p, settings: { ...p.settings, mode } } : p
  return setRound(next, { ...round, mode, ids })
}
export function modeFor(round: Round): Exercise {
  const answered = round.answers[round.index]
  if (answered) return answered.mode
  if (round.mode !== 'mixed') return round.mode
  const sequence: Exercise[] = ['meaning', 'reverse', 'listen', 'spelling', 'cloze']
  const mode = sequence[(round.seed + round.index) % sequence.length]
  return mode === 'cloze' && !lookup(round.ids[round.index]).sentence ? 'meaning' : mode
}
function sharesDefinition(a: Word, b: Word) {
  const aa = [a.meaning, ...a.senses.map((s) => s[1])].join('，').split('，')
  const bb = [b.meaning, ...b.senses.map((s) => s[1])].join('，').split('，')
  return aa.some((x) =>
    bb.some((y) => x === y || (Math.min(x.length, y.length) >= 2 && (x.includes(y) || y.includes(x)))),
  )
}

export function choicesFor(round: Round): Word[] {
  const entry = lookup(round.ids[round.index])
  // Resuming this screen must preserve the same choices even if a notebook
  // drill has since changed the number of attempts for the current word.
  if (entry.word === 'abundant' && round.index === 0 && round.scope === 'daily' && round.book === 'cet4')
    return ['limited', 'abundant', 'significant', 'accurate'].map(lookup)
  const rng = randomFor(round.seed + round.index * 1640531527)
  const group = byPos.get(entry.pos)!
  const result = [entry]
  const allowed = (candidate: Word) =>
    !result.some(
      (w) => w === candidate || sharesDefinition(w, candidate) || equivalentSpellings(w.word, candidate.word),
    )
  // Prefer the same exam, part of speech, and a comparable reading length.
  for (let i = 0; i < 140 && result.length < 4; i++) {
    const candidate = group[Math.floor(rng() * group.length)]
    if (
      i < 45 &&
      (!candidate.books.includes(round.book) ||
        Math.abs(candidate.meaning.length - entry.meaning.length) > 3 ||
        Math.abs(candidate.word.length - entry.word.length) > 4)
    )
      continue
    if (allowed(candidate)) result.push(candidate)
  }
  for (let i = 0; result.length < 4 && i < entries.length; i++) {
    if (allowed(entries[i])) result.push(entries[i])
  }
  return shuffle(result, rng)
}

export function answer(p: Learner, given: string | null, now = Date.now()): Learner {
  const round = getRound(p)
  const id = round.ids[round.index]
  if (!id || round.answers[round.index]) return p
  const mode = modeFor(round)
  const normalized = given === null ? null : casefold(given).slice(0, 80)
  const correct = mode === 'spelling' ? spellingMatches(id, normalized) : normalized === id
  const item: Answer = { word: id, mode, given: normalized, correct, helped: round.helped }
  const memory = grade(p.memory[id], correct, item.helped, now)
  const day = dayKey(now)
  const current = p.days[day] ?? { attempts: 0, hits: 0, ids: [] }
  const record = {
    attempts: current.attempts + 1,
    hits: current.hits + Number(correct),
    ids: current.ids.includes(id) ? current.ids : [...current.ids, id],
  }
  return setRound(
    { ...p, memory: { ...p.memory, [id]: memory }, days: { ...p.days, [day]: record } },
    { ...round, answers: round.answers.concat(item) },
  )
}
export function advance(p: Learner) {
  const r = getRound(p)
  if (!r.answers[r.index]) return p
  return setRound(p, { ...r, index: r.index + 1, helped: false })
}

export function toggleSaved(p: Learner, id: string): Learner {
  return { ...p, saved: p.saved.includes(id) ? p.saved.filter((x) => x !== id) : [id, ...p.saved] }
}
export function changeSize(p: Learner, size: number): Learner {
  const next = { ...p, settings: { ...p.settings, size } }
  const r = getRound(p)
  if (r.scope !== 'daily' || r.answers.length) return next
  const ids =
    size <= r.ids.length
      ? r.ids.slice(0, size)
      : r.ids.concat(draw(next, r.book, r.mode, size - r.ids.length, r.seed, r.ids))
  return setRound(next, { ...r, ids })
}
