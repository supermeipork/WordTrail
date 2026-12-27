import raw from '../data/words.json?raw'

export const exams = ['cet4', 'cet6', 'ielts', 'toefl'] as const
export type Exam = (typeof exams)[number]
export const examInfo = {
  cet4: {
    code: 'CET-4',
    zh: '大学英语四级',
    short: '四级词汇',
    en: 'College English Test Band 4',
    first: 'abundant',
  },
  cet6: {
    code: 'CET-6',
    zh: '大学英语六级',
    short: '六级词汇',
    en: 'College English Test Band 6',
    first: 'coherent',
  },
  ielts: { code: 'IELTS', zh: '雅思词汇', short: '雅思词汇', en: 'IELTS vocabulary', first: 'sustainable' },
  toefl: { code: 'TOEFL', zh: '托福词汇', short: '托福词汇', en: 'TOEFL vocabulary', first: 'hypothesis' },
}

export type Word = {
  word: string
  ipa: string
  pos: string
  meaning: string
  topic?: Exam
  books: Exam[]
  sentence: string
  translation: string
  phrase: string
  senses: [string, string][]
  forms: Record<string, string>
}

type Source = [
  string,
  string,
  string,
  string,
  number,
  string,
  string,
  string,
  [string, string][],
  Record<string, string>,
  Exam?,
]
export const entries: Word[] = (JSON.parse(raw) as Source[]).map(
  ([word, ipa, pos, meaning, flags, sentence, translation, phrase, senses, forms, topic]) => ({
    word,
    ipa,
    pos,
    meaning,
    topic,
    books: exams.filter((_, i) => flags & (1 << i)),
    sentence,
    translation,
    phrase,
    senses,
    forms,
  }),
)
export const words = new Map(entries.map((e) => [e.word, e]))
export const byExam = Object.fromEntries(
  exams.map((exam) => [exam, entries.filter((e) => e.books.includes(exam))]),
) as Record<Exam, Word[]>
export const byPos = new Map<string, Word[]>()
for (const e of entries) {
  const group = byPos.get(e.pos)
  if (group) group.push(e)
  else byPos.set(e.pos, [e])
}
export const casefold = (s: string) => s.normalize('NFKC').toLowerCase().trim()
export const lookup = (id: string) => words.get(id)!
