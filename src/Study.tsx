import { alternative } from './spelling'
import { useState, useMemo } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ListPlus,
  Play,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { byExam, entries, casefold, examInfo, exams, lookup, type Exam, type Word } from './bank'
import { useStudy, type NotebookTab, type T } from './context'
import {
  countStreak,
  custom,
  dayKey,
  dueList,
  isDue,
  mastered,
  reviewList,
  selectBook,
  startOfDay,
  type Memory,
} from './learning'
import { Engraving } from './plates'
import { Save, Speaker } from './ui'

const pageSize = 20
const statuses = {
  all: ['全部状态', 'Any status'],
  new: ['未学习', 'New'],
  learning: ['学习中', 'Learning'],
  mastered: ['已掌握', 'Mastered'],
  due: ['待复习', 'Due'],
} as const
type Status = keyof typeof statuses

function stage(m: Memory | undefined, now: number): Status {
  if (!m) return 'new'
  if (isDue(m, now)) return 'due'
  if (mastered(m)) return 'mastered'
  return 'learning'
}
function matches(w: Word, q: string) {
  return (
    w.word.includes(q) ||
    alternative(w.word)?.includes(q) ||
    w.meaning.includes(q) ||
    w.senses.some(([, cn]) => cn.includes(q))
  )
}
function orderByQuery(list: Word[], q: string) {
  if (!q) return list
  return list
    .filter((w) => matches(w, q))
    .sort((a, b) => {
      const score = (w: Word) =>
        w.word === q
          ? 0
          : alternative(w.word) === q
            ? 0.5
            : w.word.startsWith(q)
              ? 1
              : w.meaning.startsWith(q)
                ? 2
                : 3
      return score(a) - score(b)
    })
}

type SelectOptions = {
  id: string
  caption: string
  options: readonly [string, string][]
  value: string
  change: (value: string) => void
}
function Select({ id, caption, options, value, change }: SelectOptions) {
  return (
    <div className="select">
      <select id={id} value={value} onChange={(e) => change(e.target.value)} aria-label={caption}>
        {options.map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
      <ChevronRight size={15} />
    </div>
  )
}
function SearchBar({ value, change }: { value: string; change: (input: string) => void }) {
  const { t, view } = useStudy()
  const label =
    view === 'notebook'
      ? t('搜索生词本', 'Search words')
      : t('搜索英文单词或中文释义', 'Search in English or Chinese')
  return (
    <div className="search">
      <Search size={18} />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => change(e.target.value)}
        autoComplete="off"
        spellCheck={false}
        autoCapitalize="none"
      />
      {value && (
        <button className="icon-button" onClick={() => change('')} aria-label={t('清空搜索', 'Clear search')}>
          <X size={16} />
        </button>
      )}
    </div>
  )
}

function WordList({
  list,
  page,
  setPage,
  note,
  clear,
}: {
  list: Word[]
  page: number
  setPage: (n: number) => void
  note?: NotebookTab
  clear: () => void
}) {
  const { p, t, inspect, now } = useStudy()
  const size = list.length
  const total = Math.ceil(size / pageSize)
  const current = Math.min(page, Math.max(0, total - 1))
  if (!size)
    return (
      <div className="empty">
        <Search size={35} />
        <h2>{t('没有匹配的单词', 'No matches')}</h2>
        <button className="secondary-btn" onClick={clear}>
          {t('清除筛选条件', 'Clear filters')}
        </button>
      </div>
    )
  const shift = (delta: number) => {
    setPage(current + delta)
    window.scrollTo({ top: 0 })
  }
  return (
    <>
      <ul className="word-list">
        {list.slice(current * pageSize, (current + 1) * pageSize).map((w) => {
          const m = p.memory[w.word]
          const status = stage(m, now)
          const badge =
            note === 'missed'
              ? t('答错 ' + m.misses + ' 次', m.misses + (m.misses === 1 ? ' miss' : ' misses'))
              : t(statuses[status][0], statuses[status][1])
          return (
            <li key={w.word}>
              <button className="row-body" onClick={() => inspect(w)} aria-haspopup="dialog">
                <span className="row-word">
                  <strong lang="en">{w.word}</strong>
                  <span className="row-ipa" lang="en-fonipa">
                    /{w.ipa}/
                  </span>
                </span>
                <span className="row-cn">
                  <i>{w.pos}</i> <span lang="zh-CN">{w.meaning}</span>
                </span>
                <span className={'row-stage ' + (note === 'missed' ? 'missed' : status)}>{badge}</span>
              </button>
              <Speaker entry={w} />
              <Save entry={w} />
            </li>
          )
        })}
      </ul>
      <div className="list-footer">
        <span>
          {t(
            '共 ' + size.toLocaleString() + ' 个单词',
            size.toLocaleString() + (size === 1 ? ' word' : ' words'),
          )}
        </span>
        {total > 1 && (
          <div className="pages">
            <button
              type="button"
              className="icon-button"
              aria-label={t('上一页', 'Previous page')}
              disabled={current === 0}
              onClick={() => shift(-1)}
            >
              <ChevronLeft size={19} />
            </button>
            <span>
              {current + 1} / {total}
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label={t('下一页', 'Next page')}
              disabled={current + 1 === total}
              onClick={() => shift(1)}
            >
              <ChevronRight size={19} />
            </button>
          </div>
        )}
      </div>
    </>
  )
}

export function Library() {
  const { p, t, update, go, now, notify } = useStudy()
  const [deck, select] = useState<Exam | 'all'>(p.settings.book)
  const [query, search] = useState('')
  const [page, setPage] = useState(0)
  const [status, filter] = useState<Status>('all')
  const [sort, reorder] = useState('recommended')
  const q = casefold(query)
  function clear() {
    search('')
    filter('all')
    reorder('recommended')
    setPage(0)
  }
  const pool = deck === 'all' ? entries : byExam[deck]
  const studied = pool.reduce((n, w) => n + Number(!!p.memory[w.word]), 0)
  const matching = useMemo(() => {
    const list = orderByQuery(
      pool.filter((w) => status === 'all' || stage(p.memory[w.word], now) === status),
      q,
    )
    if (sort === 'az') list.sort((a, b) => a.word.localeCompare(b.word))
    else if (sort === 'recent')
      list.sort((a, b) => (p.memory[b.word]?.last ?? 0) - (p.memory[a.word]?.last ?? 0))
    return list
  }, [q, status, sort, pool, p.memory, now])
  const regular = deck !== 'all' && !q && status === 'all' && !page && sort === 'recommended'
  const count = Math.min(p.settings.size, matching.length - page * pageSize)
  const start = () => {
    go('practice')
    if (regular) {
      update(selectBook(p, deck))
    } else {
      const group = matching.slice(page * pageSize, page * pageSize + p.settings.size)
      const next = custom(
        p,
        group.map((w) => w.word),
        'selection',
      )
      update(next)
      if (next.extra?.mode !== p.settings.mode)
        notify(t('本组部分词没有例句，已切换为英选中', 'Some examples are unavailable. Using word meanings.'))
    }
  }
  const label = regular
    ? deck === p.settings.book
      ? t('继续练习', 'Continue')
      : t('使用此词库', 'Choose deck')
    : t('练习 ' + Math.max(0, count) + ' 词', 'Practice ' + Math.max(0, count))
  return (
    <section className="sheet workspace">
      <div className="page-title">
        <Engraving name="book" />
        <h1>{t('词库', 'Library')}</h1>
        <button className="primary" disabled={matching.length === 0} onClick={start}>
          <BookOpen size={17} />
          {label}
        </button>
      </div>
      <div className="tab-row books" role="group" aria-label={t('按考试筛选', 'Filter by exam')}>
        {([...exams, 'all'] as const).map((id) => (
          <button
            key={id}
            aria-pressed={deck === id}
            onClick={() => {
              select(id)
              setPage(0)
            }}
          >
            {id === 'all' ? t('全部', 'All') : examInfo[id].code}
          </button>
        ))}
      </div>
      <div className="book-progress">
        <span>{deck === 'all' ? t('全部词汇', 'All words') : t(examInfo[deck].zh, examInfo[deck].en)}</span>
        <span>
          {t('已练习 ', 'Practiced ')}
          <b>{studied.toLocaleString()}</b> / {pool.length.toLocaleString()}
        </span>
        <span className="track">
          <span style={{ width: (studied * 100) / pool.length + '%' }} />
        </span>
      </div>
      <div className="word-controls">
        <SearchBar
          value={query}
          change={(v) => {
            search(v)
            setPage(0)
          }}
        />
        <Select
          id="word-status"
          caption={t('学习状态', 'Learning status')}
          value={status}
          change={(v) => {
            filter(v as Status)
            setPage(0)
          }}
          options={Object.entries(statuses).map(([k, v]) => [k, t(v[0], v[1])])}
        />
        <Select
          id="word-order"
          caption={t('排序方式', 'Sort by')}
          value={sort}
          change={(v) => {
            reorder(v)
            setPage(0)
          }}
          options={[
            ['recommended', t('推荐顺序', 'Recommended')],
            ['az', t('字母顺序', 'A to Z')],
            ['recent', t('最近练习', 'Recent')],
          ]}
        />
      </div>
      <WordList list={matching} page={page} setPage={setPage} clear={clear} />
    </section>
  )
}

const notebookCopy: Record<NotebookTab, [string, string]> = {
  saved: ['我的收藏', 'Saved'],
  missed: ['错词本', 'Mistakes'],
  due: ['待复习', 'Due'],
  corrected: ['已订正', 'Corrected'],
}
function emptyNote(tab: NotebookTab, t: T) {
  switch (tab) {
    case 'saved':
      return [
        t('把想多练几次的单词放在这里', 'Save words you want to revisit'),
        t(
          '在练习或词库中点按书签图标，也可以一次添加多个单词。',
          'Tap the bookmark during practice or paste a list of words.',
        ),
      ]
    case 'missed':
      return [
        t('还没有需要订正的错词', 'No mistakes to correct'),
        t(
          '答错或选择“不认识”的单词会在这里等你复习。',
          'Words you miss or skip will appear here for another try.',
        ),
      ]
    case 'due':
      return [
        t('现在没有到期的复习任务', 'All caught up'),
        t(
          '答错的词会在 10 分钟后回来，答对的词最快明天再复习。',
          'Missed words return in 10 minutes. Correct answers return tomorrow or later.',
        ),
      ]
    case 'corrected':
      return [
        t('还没有已订正的单词', 'No corrected words yet'),
        t(
          '不看提示答对曾经出错的单词，就能在这里找到它。',
          'Get a missed word right without a hint and it will move here.',
        ),
      ]
  }
}
export function Notebook({ tab, setTab }: { tab: NotebookTab; setTab: (next: NotebookTab) => void }) {
  const { t, p, open, go, update, now, notify } = useStudy()
  const [query, search] = useState('')
  const [page, setPage] = useState(0)
  const groups = {
    saved: p.saved,
    missed: reviewList(p.memory),
    due: dueList(p.memory, now),
    corrected: reviewList(p.memory, false),
  }
  const items = groups[tab].map(lookup)
  const list = orderByQuery(items, casefold(query))
  const [heading, desc] = emptyNote(tab, t)
  const hasWords = items.length > 0
  const clear = () => {
    search('')
    setPage(0)
  }
  const start = () => {
    const next = custom(
      p,
      list.map((w) => w.word),
      tab,
    )
    update(next)
    go('practice')
    if (next.extra?.mode !== p.settings.mode)
      notify(t('部分单词暂无例句，已改用英选中', 'Some examples are unavailable. Using word meanings.'))
  }
  return (
    <section className="sheet workspace">
      <div className="page-title">
        <Engraving name="quill" />
        <h1>{t('生词本', 'Notebook')}</h1>
        <button
          className="secondary-btn"
          onClick={() => {
            setTab('saved')
            clear()
            open('add')
          }}
        >
          <ListPlus size={19} />
          {t('添加单词', 'Add words')}
        </button>
      </div>
      <div className="tab-row note-tabs" role="group" aria-label={t('单词分类', 'Word groups')}>
        {(Object.keys(groups) as NotebookTab[]).map((id) => (
          <button
            key={id}
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id)
              clear()
            }}
          >
            {t(...notebookCopy[id])}
            <span>{groups[id].length}</span>
          </button>
        ))}
      </div>
      {hasWords ? (
        <>
          <div className="word-controls">
            <SearchBar
              value={query}
              change={(v) => {
                search(v)
                setPage(0)
              }}
            />
            <button disabled={!list.length} className="primary" onClick={start}>
              <Play size={15} fill="currentColor" />
              {t(
                '练习 ' + Math.min(list.length, p.settings.size) + ' 词',
                'Practice ' + Math.min(list.length, p.settings.size),
              )}
            </button>
          </div>
          <WordList list={list} page={page} setPage={setPage} note={tab} clear={clear} />
        </>
      ) : (
        <div className="empty">
          <Engraving
            name={tab === 'saved' ? 'book' : tab === 'due' ? 'watch' : tab === 'missed' ? 'key' : 'letters'}
          />
          <h2>{heading}</h2>
          <p>{desc}</p>
          <button className="primary" onClick={() => go(tab === 'saved' ? 'library' : 'practice')}>
            {tab === 'saved' ? t('浏览词库', 'Explore library') : t('去练习', 'Practice')}
            <ArrowRight size={17} />
          </button>
        </div>
      )}
    </section>
  )
}

export function Statistics() {
  const { p, t, now, go, open, update } = useStudy()
  const memory = Object.values(p.memory)
  const allCount = memory.length
  const total = memory.reduce((sum, m) => sum + m.attempts, 0)
  const hits = total - memory.reduce((sum, m) => sum + m.misses, 0)
  const due = dueList(p.memory, now)
  const today = p.days[dayKey(now)]?.ids.length ?? 0
  const goal = p.settings.goal
  const [selected, setSelected] = useState(6)
  const days = Array.from({ length: 7 }, (_, i) => startOfDay(now, i - 6))
  const day = days[selected]
  const stat = p.days[dayKey(day)]
  const max = Math.max(1, ...days.map((d) => p.days[dayKey(d)]?.ids.length ?? 0))
  const formatDate = (time: number) =>
    new Date(time).toLocaleDateString(t('zh-CN', 'en-US'), { month: 'short', day: 'numeric' })
  const number = (n: number) => n.toLocaleString(t('zh-CN', 'en-US'))
  return (
    <section className="sheet workspace statistics">
      <div className="page-title">
        <Engraving name="watch" />
        <h1>{t('学习统计', 'Progress')}</h1>
        <button className="plain" onClick={() => open('settings')}>
          <SlidersHorizontal size={17} />
          {t('调整目标', 'Edit goal')}
        </button>
      </div>
      <div className="daily-completion">
        <div>
          <h2>
            {today >= goal ? (
              <>
                <Check size={18} />
                {t('今日目标已完成', 'Goal reached')}
              </>
            ) : (
              t('今日目标', 'Daily goal')
            )}
          </h2>
          <div className="track">
            <span style={{ width: Math.min(100, (today / goal) * 100) + '%' }} />
          </div>
          <p>
            {t('今日已练习 ', 'Today ')}
            <b>{today}</b> / {goal}
            {t(' 词', ' words')}
          </p>
        </div>
        <button className="primary" onClick={() => go('practice')}>
          {t('继续练习', 'Practice')}
          <ArrowRight size={17} />
        </button>
      </div>
      <dl className="stat-totals">
        <div>
          <dt>{t('连续学习', 'Day streak')}</dt>
          <dd>
            {countStreak(p.days, now)}
            <span>{t(' 天', '')}</span>
          </dd>
        </div>
        <div>
          <dt>{t('已练单词', 'Studied')}</dt>
          <dd>{number(allCount)}</dd>
        </div>
        <div>
          <dt>{t('已掌握', 'Mastered')}</dt>
          <dd>{number(memory.filter(mastered).length)}</dd>
        </div>
        <div>
          <dt>{t('答题正确率', 'Accuracy')}</dt>
          <dd>{total ? Math.round((hits * 100) / total) + '%' : '—'}</dd>
        </div>
      </dl>
      <div className="stats-columns">
        <div className="recent">
          <h2>{t('近七天练习', 'Last seven days')}</h2>
          <div className="bars" role="group" aria-label={t('每日单词数', 'Words per day')}>
            {days.map((d, i) => {
              const n = p.days[dayKey(d)]?.ids.length ?? 0
              return (
                <button
                  key={d}
                  onClick={() => setSelected(i)}
                  aria-pressed={selected === i}
                  aria-description={formatDate(d) + t('，练习 ' + n + ' 词', ', ' + n + ' words')}
                >
                  <span>{n}</span>
                  <span className="bar" style={{ height: (n ? Math.max(6, (n / max) * 82) : 3) + 'px' }} />
                  <span>
                    {i === 6
                      ? t('今天', 'Today')
                      : new Date(d).toLocaleDateString(t('zh-CN', 'en-US'), { weekday: 'short' })}
                  </span>
                </button>
              )
            })}
          </div>
          <p aria-live="polite">
            {formatDate(day)} ·{' '}
            {stat
              ? t(
                  '答对 ' + stat.hits + ' / ' + stat.attempts + ' 题',
                  stat.hits + ' / ' + stat.attempts + ' correct',
                )
              : t('暂无练习记录', 'No practice yet')}
          </p>
        </div>
        <div className="review">
          <h2>
            <Clock3 size={18} />
            {t('间隔复习', 'Spaced review')}
          </h2>
          <p>{t('待复习 ' + number(due.length) + ' 词', number(due.length) + ' words due')}</p>
          <p>
            {t(
              '答错后 10 分钟再练。按计划独立答对 3 次后，单词记为已掌握。',
              'Try missed words again in 10 minutes. Three scheduled, unassisted successes mark a word as mastered.',
            )}
          </p>
          {due.length > 0 ? (
            <button
              className="secondary-btn"
              onClick={() => {
                update(custom(p, due, 'due'))
                go('practice')
              }}
            >
              {t('开始复习', 'Review now')}
              <ArrowRight size={17} />
            </button>
          ) : (
            <button className="secondary-btn" onClick={() => go('notebook', 'missed')}>
              {t('查看错词本', 'See mistakes')}
              <ChevronRight size={17} />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
