import { useEffect, useRef, type ReactNode } from 'react'
import {
  AudioLines,
  Bookmark,
  BookOpen,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  CircleX,
  Headphones,
  Languages,
  NotepadText,
  PencilLine,
  Settings,
  Shuffle,
  Scan,
  Volume2,
  X,
} from 'lucide-react'
import { examInfo, type Exam, type Word } from './bank'
import { useStudy, type View, type T } from './context'
import { dayKey, isDue, type Learner, type Mode, type Scope } from './learning'

export const modeLabels: Record<Mode, [string, string]> = {
  meaning: ['英选中', 'Word to meaning'],
  reverse: ['中选英', 'Meaning to word'],
  listen: ['听音辨义', 'Listening'],
  spelling: ['单词拼写', 'Spelling'],
  cloze: ['例句填空', 'Fill the gap'],
  mixed: ['混合练习', 'Mixed'],
}
export const modeIcons = {
  meaning: Languages,
  reverse: BookOpen,
  listen: Headphones,
  spelling: PencilLine,
  cloze: NotepadText,
  mixed: Shuffle,
}
export const labels: Record<Scope, [string, string]> = {
  daily: ['每日练习', 'Practice'],
  saved: ['收藏单词', 'Saved words'],
  missed: ['错词复习', 'Mistakes'],
  due: ['到期复习', 'Due for review'],
  retry: ['再练错词', 'Retry mistakes'],
  selection: ['词库练习', 'Word list'],
  corrected: ['已订正', 'Corrected'],
}
const navigation = [
  { key: 'practice', title: ['单词练习', 'Practice'] },
  { key: 'library', title: ['词库', 'Library'] },
  { key: 'notebook', title: ['生词本', 'Notebook'] },
  { key: 'stats', title: ['学习统计', 'Progress'] },
] as const

export function scheduleText(p: Learner, word: string, now: number, t: T) {
  const memory = p.memory[word]
  if (!memory) return t('未练习', 'New')
  if (isDue(memory, now)) return t('待复习', 'Due')
  if (dayKey(memory.due) === dayKey(now)) {
    const mins = Math.ceil((memory.due - now) / 60000)
    return t(mins + ' 分钟后复习', 'Review in ' + mins + ' min')
  }
  return (
    t('下次复习 ', 'Review ') +
    new Date(memory.due).toLocaleDateString(t('zh-CN', 'en-US'), { month: 'short', day: 'numeric' })
  )
}

export function deckLabel(exam: Exam, t: T) {
  const info = examInfo[exam]
  return t(info.code + ' ' + info.short, info.code + ' vocabulary')
}
export function viewLabel(view: View, t: T) {
  const item = navigation.find((i) => i.key === view)!
  return t(item.title[0], item.title[1])
}
export function Navigation({ focus }: { focus: () => void }) {
  const { view, go, open, t } = useStudy()
  const label = t('专注模式', 'Focus mode')
  return (
    <header className="site-header">
      <a
        href="#practice"
        className="identity"
        onClick={(e) => {
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault()
            go('practice')
          }
        }}
      >
        <img width="37" height="35" alt="" src="/trail.svg" />
        <span lang="en">WordTrail</span>
      </a>
      <nav className="site-nav" aria-label={t('主导航', 'Main navigation')}>
        {navigation.map(({ key, title }) => (
          <a
            key={key}
            aria-current={view === key ? 'page' : undefined}
            href={'#' + key}
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                e.preventDefault()
                go(key)
              }
            }}
          >
            {t(title[0], title[1])}
          </a>
        ))}
      </nav>
      <div className="nav-actions">
        <button
          className="focus-action"
          title={label}
          aria-label={label}
          onClick={() => {
            if (view !== 'practice') go('practice')
            focus()
          }}
        >
          <Scan size={19} />
          <span>{label}</span>
        </button>
        <i className="divider" />
        <button
          className="icon-button"
          aria-label={t('学习设置', 'Settings')}
          title={t('学习设置', 'Settings')}
          onClick={() => open('settings')}
        >
          <Settings size={21} />
        </button>
      </div>
    </header>
  )
}

export function Dialog({
  title,
  children,
  close,
  kind = '',
}: {
  title: string
  children: ReactNode
  close: () => void
  kind?: string
}) {
  const { t } = useStudy()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    const last = document.activeElement as HTMLElement | null
    node.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      node.close()
      document.body.style.overflow = prev
      if (last?.isConnected) last.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={'dialog ' + kind}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-content">
        <div className="dialog-head">
          <h2 id="dialog-title">{title}</h2>
          <button className="icon-button" aria-label={t('关闭', 'Close')} onClick={close}>
            <X size={21} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Speaker({
  entry,
  conceal = false,
  large = false,
}: {
  entry: Word
  conceal?: boolean
  large?: boolean
}) {
  const { speak, speaking, t } = useStudy()
  const playing = speaking === entry.word
  const label = t('播放发音', 'Play pronunciation') + (conceal ? '' : ' ' + entry.word)
  return (
    <button
      className={'speaker' + (playing ? ' playing' : '') + (large ? ' large' : '')}
      onClick={() => speak(entry.word)}
      aria-label={label}
      title={label}
    >
      {playing ? <AudioLines size={large ? 34 : 21} /> : <Volume2 size={large ? 34 : 21} />}
    </button>
  )
}
export function Save({ entry, conceal = false }: { entry: Word; conceal?: boolean }) {
  const { p, save, t } = useStudy()
  const saved = p.saved.includes(entry.word)
  const label =
    (saved ? t('取消收藏', 'Remove bookmark') : t('收藏单词', 'Save word')) +
    (conceal ? '' : ' ' + entry.word)
  return (
    <button
      className={'save icon-button' + (saved ? ' marked' : '')}
      aria-label={label}
      aria-pressed={saved}
      title={label}
      onClick={() => save(entry)}
    >
      <Bookmark size={23} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Marked({ entry, blank = false }: { entry: Word; blank?: boolean }) {
  const parts = entry.sentence.split(new RegExp('(?:\\b)(' + entry.word + ')(?:\\b)', 'gi'))
  return (
    <span lang="en">
      {parts.map((part, i) =>
        i % 2 === 0 ? (
          part
        ) : blank ? (
          <span key={i} className="blank" aria-label="blank">
            _____
          </span>
        ) : (
          <mark key={i}>{part}</mark>
        ),
      )}
    </span>
  )
}
export function Example({ entry }: { entry: Word }) {
  return (
    <div className="example">
      <p>
        <Marked entry={entry} />
      </p>
      <p lang="zh-CN" className="translation">
        {entry.translation}
      </p>
    </div>
  )
}
export function ResultIcon({ ok, unknown = false }: { ok: boolean; unknown?: boolean }) {
  return ok ? (
    <CircleCheck className="right-text" size={20} />
  ) : unknown ? (
    <CircleHelp className="secondary" size={20} />
  ) : (
    <CircleX className="wrong-text" size={20} />
  )
}
export function InspectWord({ entry, children }: { entry: Word; children?: ReactNode }) {
  const { inspect, t } = useStudy()
  return (
    <button type="button" onClick={() => inspect(entry)} className="inspect">
      {children ?? t('查看释义', 'Details')}
      <ChevronRight size={15} />
    </button>
  )
}
