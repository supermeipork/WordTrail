import { spellingMatches } from './spelling'
import { z } from 'zod'
import { exams, words } from './bank'
import { freshLearner, goals, groupSizes, modes, scopes, type Learner } from './learning'

export const storageKey = 'wordtrail.profile.v1'
const known = z
  .string()
  .max(40)
  .refine((w) => words.has(w))
const ids = z
  .array(known)
  .max(words.size)
  .refine((list) => new Set(list).size === list.length)
const index = z.number().int().min(0).max(50)
const count = z.number().int().min(0).max(1e9)
const time = z.number().int().min(0).max(8640000000000000)
const memory = z
  .object({
    attempts: count,
    misses: count,
    level: z.number().int().min(0).max(6),
    last: time,
    due: time,
    missed: z.boolean(),
  })
  .refine((m) => m.attempts > 0 && m.misses <= m.attempts)
const day = z
  .object({ attempts: count, hits: count, ids })
  .refine((d) => d.attempts > 0 && d.hits <= d.attempts && d.ids.length <= d.attempts)
const exercise = z.enum(modes).exclude(['mixed'])
const mode = z.enum(modes)
const book = z.enum(exams)
const answer = z
  .object({
    word: known,
    mode: exercise,
    given: z.string().max(80).nullable(),
    correct: z.boolean(),
    helped: z.boolean(),
  })
  .refine(
    (a) =>
      a.correct === (a.mode === 'spelling' ? spellingMatches(a.word, a.given) : a.word === a.given) &&
      (a.given === null || a.mode === 'spelling' || words.has(a.given)),
  )
const round = z
  .object({
    book,
    seed: z.number().int().positive().max(2147483647),
    mode,
    scope: z.enum(scopes),
    index,
    ids,
    answers: z.array(answer).max(50),
    helped: z.boolean(),
  })
  .refine(
    (r) =>
      r.ids.length > 0 &&
      r.ids.length <= 50 &&
      r.answers.length <= r.ids.length &&
      r.index <= r.answers.length &&
      r.answers.length <= r.index + 1 &&
      r.answers.every((a, i) => a.word === r.ids[i] && (a.mode !== 'cloze' || words.get(a.word)?.sentence)) &&
      (r.mode !== 'cloze' || r.ids.slice(r.answers.length).every((w) => words.get(w)?.sentence)),
  )
const profile = z
  .object({
    version: z.literal(1),
    settings: z.object({
      book,
      mode,
      theme: z.enum(['light', 'dark']),
      locale: z.enum(['en', 'zh']),
      size: z.number().refine((n) => (groupSizes as readonly number[]).includes(n)),
      goal: z.number().refine((n) => (goals as readonly number[]).includes(n)),
      speed: z.number().refine((n) => [0.8, 1, 1.15].includes(n)),
      autoplay: z.boolean(),
      advance: z.boolean(),
    }),
    memory: z.record(known, memory),
    saved: ids,
    rounds: z.partialRecord(book, round),
    extra: round.nullable(),
    days: z.record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/), day),
  })
  .refine(
    (p) =>
      Boolean(p.rounds[p.settings.book]) &&
      p.extra?.scope !== 'daily' &&
      Object.entries(p.rounds).every(([key, r]) => r && r.scope === 'daily' && r.book === key) &&
      [...Object.values(p.rounds), p.extra].every(
        (r) => !r || r.answers.every((a) => Object.hasOwn(p.memory, a.word)),
      ),
  )
export function readProfile(text: string): Learner | null {
  try {
    if (text.length > 8_000_000) return null
    const parsed = profile.safeParse(JSON.parse(text))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}
export type LoadResult = { profile: Learner; issue: null | 'corrupt' | 'blocked' }
export function loadProfile(): LoadResult {
  try {
    const text = localStorage.getItem(storageKey)
    if (text !== null) {
      const read = readProfile(text)
      if (read) return { profile: read, issue: null }
      localStorage.setItem(storageKey + '.recovery', text)
      return { profile: freshLearner(), issue: 'corrupt' }
    }
    return { profile: freshLearner(), issue: null }
  } catch {
    return { profile: freshLearner(), issue: 'blocked' }
  }
}

export function downloadData(filename: string, content: string, mime = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type: mime + ';charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 5000)
}
