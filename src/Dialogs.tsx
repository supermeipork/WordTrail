import { alternative } from './spelling'
import { useRef, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  BookMarked,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  FileUp,
  Keyboard,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react'
import { byExam, casefold, examInfo, exams, lookup, words, type Word } from './bank'
import { useStudy } from './context'
import {
  changeMode,
  changeSize,
  custom,
  dayKey,
  freshLearner,
  getRound,
  goals,
  groupSizes,
  mastered,
  modes,
  selectBook,
  type Learner,
  type Mode,
} from './learning'
import { downloadData, readProfile } from './storage'
import { Dialog, Example, scheduleText, modeIcons, modeLabels, ResultIcon, Save, Speaker } from './ui'

export function Dialogs({ detail }: { detail?: Word }) {
  const { dialog, open, t } = useStudy()
  const close = () => open(null)
  switch (dialog) {
    case 'exams':
      return (
        <Dialog title={t('选择词库', 'Choose a deck')} close={close}>
          <Exams />
        </Dialog>
      )
    case 'modes':
      return (
        <Dialog title={t('练习模式', 'Practice mode')} close={close}>
          <Modes />
        </Dialog>
      )
    case 'details':
      return (
        detail && (
          <Dialog title={t('单词详情', 'Word details')} close={close}>
            <Details entry={detail} />
          </Dialog>
        )
      )
    case 'keys':
      return (
        <Dialog title={t('键盘快捷键', 'Keyboard shortcuts')} close={close}>
          <Keys />
        </Dialog>
      )
    case 'settings':
      return (
        <Dialog title={t('学习设置', 'Settings')} close={close} kind="settings">
          <Settings />
        </Dialog>
      )
    case 'history':
      return (
        <Dialog title={t('本组答题记录', 'Session history')} close={close}>
          <History />
        </Dialog>
      )
    case 'add':
      return (
        <Dialog title={t('添加单词', 'Add words')} close={close}>
          <ImportWords />
        </Dialog>
      )
    default:
      return null
  }
}

function Exams() {
  const { p, update, go, t } = useStudy()
  return (
    <>
      <p className="dialog-lede">
        {t('切换词库时会保留每组的答题进度。', 'Each deck remembers your place.')}
      </p>
      <div className="picker-list">
        {exams.map((id) => {
          const selected = p.settings.book === id && !p.extra
          const info = examInfo[id]
          const count = byExam[id].filter((w) => p.memory[w.word]).length
          return (
            <button
              key={id}
              aria-pressed={selected}
              className="picker-row exam-row"
              onClick={() => {
                update(selectBook(p, id))
                go('practice')
              }}
            >
              <span className={'book-spine ' + id}>
                <BookMarked size={22} />
              </span>
              <span className="pick-info">
                <b>
                  {info.code} <span>{t(info.zh, '')}</span>
                </b>
                <small>
                  {t(
                    '已练 ' + count.toLocaleString() + ' / ' + byExam[id].length.toLocaleString() + ' 词',
                    count.toLocaleString() + ' of ' + byExam[id].length.toLocaleString() + ' words studied',
                  )}
                </small>
              </span>
              {selected ? <Check size={22} /> : <ChevronRight size={19} />}
            </button>
          )
        })}
      </div>
    </>
  )
}
const descriptions: Record<Mode, [string, string]> = {
  meaning: ['看英文单词，选择中文释义', 'Choose the Chinese meaning of an English word.'],
  reverse: ['根据中文释义选择英文单词', 'Match a Chinese definition to a word.'],
  listen: ['听单词发音，选择中文释义', 'Hear a word and choose its meaning.'],
  spelling: ['根据释义和读音拼写单词', 'Type the word from its meaning and sound.'],
  cloze: ['结合双语例句选出缺失的单词', 'Complete a sentence with the right word.'],
  mixed: ['交替练习不同题型', 'Rotate through the question types.'],
}
function Modes() {
  const { p, update, open, t } = useStudy()
  const r = getRound(p)
  const unavailable = r.scope !== 'daily' && r.ids.slice(r.answers.length).some((id) => !lookup(id).sentence)
  return (
    <>
      {r.answers[r.index] && (
        <p className="dialog-lede">
          {t('新模式将从下一题开始。', 'Your new mode starts with the next question.')}
        </p>
      )}
      <div className="picker-list">
        {modes.map((mode) => {
          const Icon = modeIcons[mode]
          const disabled = mode === 'cloze' && unavailable
          return (
            <button
              key={mode}
              className="picker-row"
              disabled={disabled}
              aria-pressed={mode === r.mode}
              onClick={() => {
                update(changeMode(p, mode))
                open(null)
              }}
            >
              <Icon size={21} />
              <span className="pick-info">
                <b>{t(...modeLabels[mode])}</b>
                <small>
                  {disabled
                    ? t('本组含暂无例句的单词', 'Some words in this set have no example.')
                    : t(...descriptions[mode])}
                </small>
              </span>
              {mode === r.mode && <Check size={21} />}
            </button>
          )
        })}
      </div>
    </>
  )
}

const formNames: Record<string, [string, string]> = {
  plural: ['复数', 'Plural'],
  ing: ['现在分词', 'Present participle'],
  base: ['原形', 'Base form'],
  comparative: ['比较级', 'Comparative'],
  superlative: ['最高级', 'Superlative'],
  third: ['第三人称单数', 'Third person'],
  past: ['过去式', 'Past tense'],
  participle: ['过去分词', 'Past participle'],
}
function Details({ entry }: { entry: Word }) {
  const { p, update, go, view, t, now } = useStudy()
  const mem = p.memory[entry.word]
  const forms = Object.entries(entry.forms)
  return (
    <div className="detail">
      <div className="detail-title">
        <h3 lang="en">{entry.word}</h3>
        <Speaker entry={entry} />
        <Save entry={entry} />
      </div>
      <div className="detail-meta">
        <span className="ipa" lang="en-fonipa">
          /{entry.ipa}/
        </span>
        <span>{entry.books.map((b) => examInfo[b].code).join(' · ')}</span>
      </div>
      <div className="senses">
        <p className="sense">
          <em>{entry.pos}</em>
          <strong lang="zh-CN">{entry.meaning}</strong>
        </p>
        {entry.senses.map(([part, text]) => (
          <p key={part} className="sense">
            <em>{part}</em>
            <span lang="zh-CN">{text}</span>
          </p>
        ))}
      </div>
      {entry.sentence && (
        <div className="detail-example">
          <Example entry={entry} />
          {entry.phrase ? (
            <p className="phrase">{entry.phrase}</p>
          ) : (
            <a className="credit" href={'/sentences.html#' + entry.word} target="_blank" rel="noreferrer">
              Tatoeba · CC BY 2.0 FR <ExternalLink size={12} />
            </a>
          )}
        </div>
      )}
      {forms.length > 0 && (
        <dl className="forms">
          {forms.map(([k, v]) => (
            <div key={k}>
              <dt>{t(...formNames[k])}</dt>
              <dd lang="en">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="detail-status">
        <span>
          {mem
            ? t(
                '答对 ' + (mem.attempts - mem.misses) + ' / ' + mem.attempts + ' 次',
                mem.attempts - mem.misses + ' / ' + mem.attempts + ' correct',
              )
            : t('还没有练习记录', 'No attempts yet')}
        </span>
        <span>
          {mem && mastered(mem) ? t('已掌握 · ', 'Mastered · ') : ''}
          {scheduleText(p, entry.word, now, t)}
        </span>
      </div>
      {view !== 'practice' && (
        <button
          className="primary wide"
          onClick={() => {
            update(custom(p, [entry.word], 'selection', 'spelling'))
            go('practice')
          }}
        >
          {t('练习拼写', 'Practice spelling')}
          <ArrowRight size={18} />
        </button>
      )}
    </div>
  )
}

function Keys() {
  const { t } = useStudy()
  return (
    <dl className="shortcut-list">
      {[
        [t('选择答案', 'Choose an answer'), 'A – D', '1 – 4'],
        [t('检查拼写或进入下一题', 'Check spelling or continue'), 'Enter'],
        [t('播放发音', 'Play pronunciation'), 'Space'],
        [t('展开或收起提示', 'Toggle hint'), 'H'],
        [t('不认识', 'Skip and review'), 'X'],
        [t('收藏或取消收藏', 'Toggle bookmark'), 'S'],
        [t('关闭弹窗或退出专注模式', 'Close dialog or exit focus mode'), 'Esc'],
        [t('查看快捷键', 'Show shortcuts'), '?'],
      ].map(([label, ...keys]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {keys.map((k) => (
              <kbd key={k}>{k}</kbd>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}
function Segments({
  label,
  values,
  selected,
  onChange,
}: {
  label: string
  values: [string, ReactNode][]
  selected: string
  onChange: (x: string) => void
}) {
  return (
    <div className="segments" role="group" aria-label={label}>
      {values.map(([key, name]) => (
        <button key={key} aria-pressed={key === selected} onClick={() => onChange(key)}>
          {name}
        </button>
      ))}
    </div>
  )
}
function Toggle({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string
  desc: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <button
      className="setting toggle"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
    >
      <span>
        {label}
        <small>{desc}</small>
      </span>
      <span className="switch">
        <span />
      </span>
    </button>
  )
}

function Settings() {
  const { p, preference, update, t, open, go, now, notify } = useStudy()
  const settings = p.settings
  const file = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState<Learner | 'reset' | null>(null)
  const goalLabel = t('每日目标', 'Daily goal'),
    sizeLabel = t('每组题数', 'Session size')
  const language = t('界面语言', 'Language'),
    theme = t('外观', 'Theme'),
    rate = t('发音速度', 'Speech rate')
  function backup() {
    downloadData('wordtrail-' + dayKey(now) + '.json', JSON.stringify(p))
    setMessage(t('已生成备份文件。', 'Backup file created.'))
  }
  async function restore(data: File) {
    try {
      if (data.size > 8_000_000) throw new Error()
      const imported = readProfile(await data.text())
      if (!imported) throw new Error()
      setMessage('')
      setPending(imported)
    } catch {
      setMessage(
        t('无法读取备份，请选择 WordTrail 导出的 JSON 文件。', 'Choose a valid WordTrail JSON backup.'),
      )
    }
  }
  if (pending) {
    const reset = pending === 'reset'
    return (
      <div className="confirm">
        <h3>
          {reset
            ? t('清除所有学习记录？', 'Clear all study data?')
            : t('用备份替换当前记录？', 'Replace your progress?')}
        </h3>
        <p>
          {reset
            ? t(
                '将清除这台设备上的收藏、答题记录和学习统计。建议先导出备份。',
                'This removes bookmarks, answers and progress on this device. Consider exporting a backup first.',
              )
            : t(
                '备份包含 ' +
                  pending.saved.length +
                  ' 个收藏和 ' +
                  Object.keys(pending.memory).length +
                  ' 个已练单词，将覆盖本机记录和设置。',
                'This backup has ' +
                  pending.saved.length +
                  ' bookmarks and ' +
                  Object.keys(pending.memory).length +
                  ' studied words. It replaces local records and settings.',
              )}
        </p>
        <div className="btn-group">
          <button className="secondary-btn" onClick={() => setPending(null)}>
            {t('取消', 'Cancel')}
          </button>
          <button
            className={reset ? 'danger-btn' : 'primary'}
            onClick={() => {
              if (reset) {
                const clean = freshLearner()
                clean.settings = { ...clean.settings, theme: settings.theme, locale: settings.locale }
                update(clean)
              } else update(pending)
              go('practice')
              notify(reset ? t('记录已清除', 'Study data cleared') : t('备份已恢复', 'Backup restored'))
            }}
          >
            {reset ? t('确认清除', 'Clear data') : t('确认恢复', 'Restore backup')}
          </button>
        </div>
      </div>
    )
  }
  return (
    <div className="settings-body">
      <div className="setting">
        <span>{language}</span>
        <Segments
          label={language}
          values={[
            ['zh', '中文'],
            ['en', 'English'],
          ]}
          selected={settings.locale}
          onChange={(k) => preference({ locale: k === 'en' ? 'en' : 'zh' })}
        />
      </div>
      <div className="setting">
        <span>{theme}</span>
        <Segments
          label={theme}
          values={[
            [
              'light',
              <>
                <Sun size={15} />
                {t('日间', 'Day')}
              </>,
            ],
            [
              'dark',
              <>
                <Moon size={15} />
                {t('夜间', 'Night')}
              </>,
            ],
          ]}
          selected={settings.theme}
          onChange={(k) => preference({ theme: k === 'dark' ? 'dark' : 'light' })}
        />
      </div>
      <div className="setting">
        <label htmlFor="goal">
          {goalLabel}
          <small>{t('同一天内重复练习只计一个词。', 'Counts unique words per day.')}</small>
        </label>
        <select
          id="goal"
          value={settings.goal}
          onChange={(e) => preference({ goal: Number(e.target.value) })}
        >
          {goals.map((g) => (
            <option key={g} value={g}>
              {g}
              {t(' 词', ' words')}
            </option>
          ))}
        </select>
      </div>
      <div className="setting">
        <label htmlFor="size">
          {sizeLabel}
          <small>{t('已答题时，新题数从下一组生效。', 'In-progress sets keep their size.')}</small>
        </label>
        <select
          id="size"
          value={settings.size}
          onChange={(e) => update(changeSize(p, Number(e.target.value)))}
        >
          {groupSizes.map((g) => (
            <option key={g} value={g}>
              {g}
              {t(' 题', ' items')}
            </option>
          ))}
        </select>
      </div>
      <div className="setting">
        <span>{rate}</span>
        <Segments
          label={rate}
          values={['0.8', '1', '1.15'].map((v) => [v, v + '×'])}
          selected={String(settings.speed)}
          onChange={(k) => preference({ speed: Number(k) })}
        />
      </div>
      <Toggle
        label={t('自动发音', 'Auto-play words')}
        desc={t('英选中时自动朗读新词。', 'Read each new word in meaning practice.')}
        checked={settings.autoplay}
        onChange={() => preference({ autoplay: !settings.autoplay })}
      />
      <Toggle
        label={t('答对后自动继续', 'Auto-advance')}
        desc={t('答对后停留约 2 秒，再进入下一题。', 'Wait about two seconds after correct answers.')}
        checked={settings.advance}
        onChange={() => preference({ advance: !settings.advance })}
      />
      <button className="setting line-action" onClick={() => open('keys')}>
        <span>
          <Keyboard size={17} />
          {t('键盘快捷键', 'Keyboard shortcuts')}
        </span>
        <ChevronRight size={16} />
      </button>
      <div className="backup">
        <h3>{t('学习记录', 'Your data')}</h3>
        <p>
          {t(
            '进度仅保存在当前浏览器。更换设备或清理缓存前，请先导出备份。',
            'Progress lives in this browser. Export a backup before switching devices or clearing site data.',
          )}
        </p>
        <div className="btn-group">
          <button onClick={backup}>
            <Download size={16} />
            {t('导出备份', 'Export')}
          </button>
          <button onClick={() => file.current?.click()}>
            <FileUp size={16} />
            {t('恢复备份', 'Restore')}
          </button>
          <input
            type="file"
            hidden
            ref={file}
            accept="application/json,.json"
            onChange={(e) => {
              const item = e.target.files?.[0]
              if (item) void restore(item)
              e.target.value = ''
            }}
          />
          <button className="reset" onClick={() => setPending('reset')}>
            <RotateCcw size={15} />
            {t('清除记录', 'Reset')}
          </button>
        </div>
        {message && <p role="status">{message}</p>}
      </div>
      <div className="credits">
        <a href="/licenses.txt" target="_blank" rel="noreferrer">
          {t('开源许可', 'Licenses')}
          <ExternalLink size={12} />
        </a>
        <a href="/data-licenses.txt" target="_blank" rel="noreferrer">
          {t('词库来源', 'Dictionary credits')}
          <ExternalLink size={12} />
        </a>
        <a href="/sentences.html" target="_blank" rel="noreferrer">
          {t('例句来源', 'Example credits')}
          <ExternalLink size={12} />
        </a>
      </div>
    </div>
  )
}
function History() {
  const { p, t, inspect } = useStudy()
  const r = getRound(p)
  const hits = r.answers.filter((a) => a.correct).length
  return (
    <>
      <p className="dialog-lede">
        {t(
          '已答 ' + r.answers.length + ' / ' + r.ids.length + ' 题，答对 ' + hits + ' 题',
          r.answers.length + ' of ' + r.ids.length + ' answered · ' + hits + ' correct',
        )}
      </p>
      <div className="history">
        {r.answers.length === 0 ? (
          <p className="history-empty">
            {t(
              '答题后可以在这里查看每个单词和答案。',
              'Your words and answers will appear here after you practice.',
            )}
          </p>
        ) : (
          r.answers.map((a, i) => {
            const item = lookup(a.word)
            return (
              <div className="history-row" key={a.word}>
                <span className="num">{i + 1}</span>
                <ResultIcon ok={a.correct} unknown={a.given === null} />
                <button onClick={() => inspect(item)}>
                  <b>{item.word}</b> <span lang="zh-CN">{item.meaning}</span>
                  {!a.correct && (
                    <small>
                      {a.given === null
                        ? t('不认识', 'Skipped')
                        : t('你的答案是 ', 'Your answer was ') + a.given}
                    </small>
                  )}
                  {a.helped && <small>{t('使用了提示', 'Hint used')}</small>}
                </button>
                <Speaker entry={item} />
                <Save entry={item} />
              </div>
            )
          })
        )}
      </div>
    </>
  )
}

function ImportWords() {
  const [value, setValue] = useState('')
  const { p, update, t, open, notify, go } = useStudy()
  const tokens = [...new Set(casefold(value).match(/[a-z]+(?:['-][a-z]+)*/g) ?? [])]
  const resolve = (input: string) => (words.has(input) ? input : (alternative(input) ?? input))
  const found = [...new Set(tokens.map(resolve).filter((w) => words.has(w)))]
  const missing = tokens.filter((w) => !words.has(resolve(w)))
  const additions = found.filter((w) => !p.saved.includes(w))
  const save = () => {
    update({ ...p, saved: [...additions, ...p.saved] })
    open(null)
    notify(t('已收藏 ' + additions.length + ' 个单词', additions.length + ' new words saved'))
  }
  return (
    <div className="add-words">
      <p className="dialog-lede">
        {t(
          '输入或粘贴英文单词，可用空格、逗号或换行分隔。只添加词库中已收录的单词。',
          'Paste words separated by spaces, commas, or new lines. Only words from the library can be added.',
        )}
      </p>
      <textarea
        aria-label={t('要添加的单词', 'Words to add')}
        rows={5}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={30000}
        spellCheck={false}
        placeholder="abundant, acquire, coherent…"
      />
      <div className="import-preview" aria-live="polite">
        {found.length > 0 && (
          <p>
            <CheckCircle2 size={17} />
            {t(
              '可添加 ' + additions.length + ' 个，已收藏 ' + (found.length - additions.length) + ' 个',
              additions.length + ' new, ' + (found.length - additions.length) + ' already saved',
            )}
          </p>
        )}
        {missing.length > 0 && (
          <p>
            {t('未收录 ', 'Not found ')}
            {missing.slice(0, 15).join(', ')}
            {missing.length > 15 ? '…' : ''}
          </p>
        )}
        {value.trim() !== '' && !tokens.length && (
          <p>{t('请输入英文单词。', 'Please enter English words.')}</p>
        )}
      </div>
      <div className="btn-group">
        <button className="plain" onClick={() => go('library')}>
          {t('浏览词库', 'Browse library')}
        </button>
        <button className="primary" disabled={!additions.length} onClick={save}>
          {t('添加到生词本', 'Add to notebook')}
        </button>
      </div>
    </div>
  )
}
