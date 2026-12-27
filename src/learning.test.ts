import { describe, it, expect } from 'vitest'
import { byExam, entries, examInfo, exams, lookup } from './bank'
import {
  advance,
  answer,
  changeMode,
  changeSize,
  choicesFor,
  countStreak,
  custom,
  daily,
  dayKey,
  dueList,
  freshLearner,
  getRound,
  grade,
  intervalDays,
  isDue,
  mastered,
  modeFor,
  modes,
  reviewList,
  selectBook,
  setRound,
  startOfDay,
  toggleSaved,
} from './learning'
import { readProfile } from './storage'

const noon = new Date(2026, 2, 7, 12, 0).getTime()
const later = (n: number) => startOfDay(noon, n)
describe('Study calendar', () => {
  it('counts consecutive local calendar days and retains yesterday until today is over', () => {
    const d = { ids: ['abundant'], attempts: 1, hits: 1 }
    const days = { [dayKey(noon)]: d, [dayKey(later(-1))]: d, [dayKey(later(-3))]: d }
    expect(countStreak(days, noon)).toBe(2)
    expect(countStreak(days, later(1))).toBe(2)
    expect(countStreak(days, later(2))).toBe(0)
    expect(dayKey(later(1) - 1)).toBe(dayKey(noon))
  })
  it('brings mistakes back in ten minutes then learns on scheduled days', () => {
    let m = grade(undefined, false, false, noon)
    expect(m.missed).toBe(true)
    expect(isDue(m, noon + 599999)).toBe(false)
    expect(isDue(m, noon + 600000)).toBe(true)
    m = grade(m, true, false, noon + 600000)
    expect(m.level).toBe(1)
    expect(m.due).toBe(later(1))
    expect(m.missed).toBe(false)
    expect(grade(m, true, false, noon + 601000).level).toBe(1)
    m = grade(m, true, false, m.due)
    expect(m.due).toBe(later(4))
    expect(mastered(m)).toBe(false)
    m = grade(m, true, false, m.due)
    expect(m.due).toBe(later(11))
    expect(mastered(m)).toBe(true)
    for (let i = 0; i < 12; i++) m = grade(m, true, false, m.due)
    expect(m.level).toBe(intervalDays.length - 1)
    expect(m.due).toBe(startOfDay(m.last, 60))
    m = grade(m, false, false, m.due)
    expect(mastered(m)).toBe(false)
    expect(m.level).toBe(0)
  })
  it('does not promote a hinted answer or treat it as an independent correction', () => {
    let m = grade(undefined, false, false, noon)
    m = grade(m, true, true, noon + 2000)
    expect(m.level).toBe(0)
    expect(m.missed).toBe(true)
    expect(m.due).toBe(later(1))
    m = grade(m, true, false, m.due)
    expect(m.level).toBe(1)
    expect(m.missed).toBe(false)
    m = grade(m, true, false, m.due)
    m = grade(m, true, true, m.due)
    expect(mastered(m)).toBe(false)
  })
})

describe('Study sessions', () => {
  it('keeps attempts and unique word counts separate and handles skipped words', () => {
    const s = answer(freshLearner(), null, noon)
    expect(getRound(s).answers[0].correct).toBe(false)
    expect(reviewList(s.memory)).toEqual(['abundant'])
    expect(dueList(s.memory, noon)).toEqual([])
    const later = noon + 610000
    expect(dueList(s.memory, later)).toEqual(['abundant'])
    const redo = answer(custom(s, ['abundant'], 'missed'), 'abundant', later)
    expect(redo.days[dayKey(later)]).toEqual({ attempts: 2, hits: 1, ids: ['abundant'] })
    expect(reviewList(redo.memory)).toEqual([])
    expect(reviewList(redo.memory, false)).toEqual(['abundant'])
    expect(getRound(advance(redo)).index).toBe(1)
    expect(redo.rounds.cet4).toEqual(s.rounds.cet4)
  })
  it('never grades twice, never skips a question, and ignores case and spaces in spelling', () => {
    let s = changeMode(freshLearner(), 'spelling')
    expect(advance(s)).toBe(s)
    s = answer(s, '  AbUNdANT ', noon)
    expect(getRound(s).answers[0].correct).toBe(true)
    expect(answer(s, 'word', noon)).toBe(s)
    expect(Object.keys(s.memory)).toEqual(['abundant'])
    const next = advance(s)
    expect(getRound(next).index).toBe(1)
    expect(advance(next)).toBe(next)
  })
  it('restores per-exam mode and question after switching decks, keeps shared study history', () => {
    let s = advance(answer(changeMode(freshLearner(), 'reverse'), 'abundant', Date.now()))
    const original = getRound(s)
    for (const exam of exams.slice(1)) {
      s = selectBook(s, exam)
      expect(getRound(s).ids[0]).toBe(examInfo[exam].first)
      s = changeMode(s, 'listen')
    }
    s = selectBook(s, 'cet4')
    expect(getRound(s)).toEqual(original)
    expect(s.settings.mode).toBe('reverse')
    expect(s.memory.abundant.attempts).toBe(1)
  })
  it('includes due vocabulary first, excludes repetitions, and presents only fillable gaps', () => {
    const s = freshLearner()
    for (const w of ['abundant', 'acquire', 'achieve']) {
      s.memory[w] = grade(undefined, false, false, noon)
    }
    for (const exam of exams) {
      for (const mode of modes) {
        const test = { ...s, settings: { ...s.settings, size: 50, mode } }
        const r = daily(test, exam, later(1))
        expect(new Set(r.ids).size).toBe(50)
        if (exam === 'cet4') expect(r.ids.slice(0, 3).sort()).toEqual(['abundant', 'achieve', 'acquire'])
        for (let i = 0; i < 50; i++) {
          const w = lookup(r.ids[i])
          if (!w.books.includes(exam)) throw Error(w.word)
          if (modeFor({ ...r, index: i }) === 'cloze' && !w.sentence) throw Error(w.word + ' has no sentence')
        }
      }
    }
  })
  it('changes the length before starting, protects an active session, and reaches a summary', () => {
    let s = changeSize(freshLearner(), 5)
    expect(getRound(s).ids).toHaveLength(5)
    s = changeSize(s, 30)
    expect(new Set(getRound(s).ids).size).toBe(30)
    s = changeSize(s, 5)
    s = answer(s, null, noon)
    const r = getRound(s)
    s = changeSize(s, 20)
    expect(getRound(s)).toBe(r)
    s = advance(s)
    for (let i = 1; i < 5; i++) s = advance(answer(s, getRound(s).ids[i], noon + i * 100))
    const finished = getRound(s)
    expect(finished.index).toBe(5)
    expect(finished.answers).toHaveLength(5)
    expect(advance(s)).toBe(s)
    expect(answer(s, null, noon)).toBe(s)
    expect(daily(s)).toMatchObject({ ids: expect.any(Array) })
    expect(daily(s).ids).toHaveLength(20)
    expect(readProfile(JSON.stringify(s))).toEqual(s)
  })
  it('handles changing to cloze midway without replacing past answers', () => {
    const s = freshLearner()
    const r = getRound(s)
    const noExample = byExam.cet4.find((w) => !w.sentence)!.word
    const partial = advance(
      answer(setRound(s, { ...r, ids: ['abundant', noExample, 'acquire'] }), 'abundant', noon),
    )
    const changed = getRound(changeMode(partial, 'cloze'))
    expect(changed.ids[0]).toBe('abundant')
    expect(changed.answers).toEqual(getRound(partial).answers)
    expect(changed.ids).toHaveLength(3)
    expect(changed.ids.every((w) => lookup(w).sentence)).toBe(true)
    const saved = custom(partial, [noExample], 'saved', 'cloze')
    expect(getRound(saved).mode).toBe('meaning')
    expect(changeMode(saved, 'cloze')).toBe(saved)
  })
})

describe('Vocabulary integrity', () => {
  it('has complete searchable entries and aligned fill-in examples', () => {
    expect(entries.length).toBeGreaterThan(10000)
    expect(new Set(entries.map((w) => w.word)).size).toBe(entries.length)
    for (const item of entries) {
      if (!/^[a-z]+$/.test(item.word) || !item.books.length || !item.pos || !item.ipa || !item.meaning)
        throw Error('Invalid ' + item.word)
      if (
        item.sentence &&
        (!new RegExp('\\b' + item.word + '\\b', 'i').test(item.sentence) || !item.translation)
      )
        throw Error('Unmatched ' + item.word)
    }
  })
  it('provides a stable set of four distinct options with exactly one target for every word', () => {
    const base = getRound(freshLearner())
    for (const entry of entries) {
      const r = { ...base, book: entry.books[0], ids: [entry.word] }
      const options = choicesFor(r)
      if (
        new Set(options.map((w) => w.meaning)).size !== 4 ||
        new Set(options).size !== 4 ||
        !options.includes(entry)
      ) {
        throw Error(entry.word + ' distractors')
      }
    }
    const s = freshLearner()
    const before = choicesFor(getRound(s))
    const after = choicesFor(getRound(answer(s, 'limited', noon)))
    expect(after).toEqual(before)
  })
})

describe('Data portability', () => {
  it('round-trips daily and special sessions, with bookmarked words', () => {
    const s = toggleSaved(advance(answer(freshLearner(), 'limited', noon)), 'abundant')
    const practice = answer(custom(s, ['abundant'], 'saved', 'reverse'), 'abundant', noon + 1050)
    expect(readProfile(JSON.stringify(practice))).toEqual(practice)
    expect(toggleSaved(s, 'abundant').saved).toHaveLength(0)
  })
  it('rejects malformed or unrelated files without partial application', () => {
    const s = freshLearner()
    for (const data of [
      null,
      {},
      [],
      { ...s, saved: ['<script>'] },
      { ...s, saved: ['abundant', 'abundant'] },
      { ...s, rounds: {} },
      { ...s, version: 0 },
      { ...s, settings: { ...s.settings, size: 42 } },
      { ...s, rounds: { cet4: { ...getRound(s), index: 4 } } },
      { ...s, days: { anything: [] } },
    ]) {
      expect(readProfile(JSON.stringify(data))).toBeNull()
    }
    expect(readProfile('not json')).toBeNull()
  })
})

describe('Regional spelling and repeat practice', () => {
  it('accepts alternative US and UK spellings without confusing other words or changing the prompt', () => {
    for (const [id, given] of [
      ['analyze', 'analyse'],
      ['realize', 'realise'],
      ['memorize', 'memorise'],
      ['color', 'colour'],
      ['centre', 'Center'],
      ['defense', 'defence'],
    ]) {
      const attempt = answer(custom(freshLearner(), [id], 'selection', 'spelling'), given, noon)
      expect(getRound(attempt).answers[0]).toMatchObject({
        word: id,
        correct: true,
        given: given.toLowerCase(),
      })
      expect(readProfile(JSON.stringify(attempt))).toEqual(attempt)
    }
    for (const [id, given] of [
      ['size', 'sise'],
      ['surprise', 'surprize'],
      ['practice', 'practise'],
      ['exercise', 'exercize'],
    ]) {
      const attempt = answer(custom(freshLearner(), [id], 'selection', 'spelling'), given, noon)
      expect(getRound(attempt).answers[0].correct).toBe(false)
    }
  })
  it('opens a fresh session for a completed deck without clearing study history', () => {
    let s = changeSize(freshLearner(), 5)
    for (let i = 0; i < 5; i++) s = advance(answer(s, getRound(s).ids[i]))
    const next = selectBook(selectBook(s, 'ielts'), 'cet4')
    expect(getRound(next).index).toBe(0)
    expect(next.memory).toEqual(s.memory)
  })
})
