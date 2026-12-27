import { useLayoutEffect, useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  CornerDownLeft,
  Eye,
  History,
  Keyboard,
  Lightbulb,
  Minimize,
  RotateCcw,
  X,
} from 'lucide-react'
import { examInfo, lookup, type Word } from './bank'
import { useStudy, type T } from './context'
import {
  advance,
  answer,
  choicesFor,
  custom,
  daily,
  dayKey,
  getRound,
  modeFor,
  setRound,
  type Answer,
  type Exercise,
  type Round,
} from './learning'
import {
  deckLabel,
  Example,
  InspectWord,
  labels,
  Marked,
  modeLabels,
  ResultIcon,
  scheduleText,
  Save,
  Speaker,
} from './ui'

import { Engraving, PlateArt } from './plates'
type FocusProps = { focus: boolean; toggleFocus: () => void }
export function Practice(props: FocusProps) {
  const { p } = useStudy()
  const round = getRound(p)
  if (round.index >= round.ids.length) return <Summary {...props} round={round} />
  return <Question {...props} round={round} key={round.seed + '-' + round.index + '-' + round.mode} />
}

function Question({ round, focus, toggleFocus }: FocusProps & { round: Round }) {
  const { p, update, open, dialog, t, speak, save, notify } = useStudy()
  const item = lookup(round.ids[round.index])
  const mode = modeFor(round)
  const selected = round.answers[round.index]
  const options = choicesFor(round)
  const [guess, setGuess] = useState('')
  const [showHint, hint] = useState<boolean>(round.helped && !selected)
  const [ready, setReady] = useState(true)
  const input = useRef<HTMLInputElement>(null)
  const after = useRef<HTMLDivElement>(null)
  const last = round.index === round.ids.length - 1
  const auto = p.settings.advance && selected?.correct && !last && ready
  const step = 120 / round.ids.length
  const gap = Math.min(2, step / 3)
  const dash = String(step - gap) + ' ' + gap
  const currentNumber = String(round.index + 1).padStart(2, '0')
  const questionTotal = String(round.ids.length).padStart(2, '0')
  const focusLabel = t('退出专注模式', 'Exit focus mode')
  const deckTitle = round.scope === 'daily' ? deckLabel(round.book, t) : t(...labels[round.scope])
  const mobileLabel = {
    meaning: 'Meaning',
    reverse: 'Reverse',
    listen: 'Listening',
    spelling: 'Spelling',
    cloze: 'Cloze',
    mixed: 'Mixed',
  }
  const modeText =
    round.mode === 'mixed'
      ? t('混合 · ' + modeLabels[mode][0], 'Mixed · ' + modeLabels[mode][1])
      : t(...modeLabels[round.mode])
  function submit(text: string | null) {
    if (selected) return
    if (text !== null && !text.trim()) {
      input.current?.focus()
      return
    }
    notify('')
    update((old) => answer(old, text))
    hint(false)
  }
  function next() {
    if (selected) update(advance)
  }
  function toggleHint() {
    if (selected) return
    if (!round.helped) update((old) => setRound(old, { ...getRound(old), helped: true }))
    hint(!showHint)
    input.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    if (mode === 'spelling' && !selected && matchMedia('(pointer:fine)').matches) {
      input.current?.focus({ preventScroll: true })
    }
  }, [mode, !!selected])
  useEffect(() => {
    if (!selected && (mode === 'listen' || (p.settings.autoplay && mode === 'meaning'))) {
      const delay = window.setTimeout(() => speak(item.word), 170)
      return () => window.clearTimeout(delay)
    }
  }, [mode, item.word, !!selected])
  useEffect(() => {
    if (!selected || !auto || dialog) return
    const timer = window.setTimeout(next, 2200)
    return () => window.clearTimeout(timer)
  }, [auto, dialog, selected])
  useEffect(() => {
    if (!selected || !after.current) return
    const box = after.current.getBoundingClientRect()
    const nav = document.querySelector('.site-nav')
    const bottomMargin = window.innerWidth <= 760 ? (nav?.clientHeight ?? 0) + 20 : 24
    if (box.bottom > window.innerHeight - bottomMargin) {
      window.scrollBy({
        top: box.bottom - window.innerHeight + bottomMargin,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    }
  }, [!!selected])
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (dialog || e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey)
        return
      const key = e.key.toLowerCase()
      const typing = e.target instanceof HTMLInputElement
      if (typing) return
      if (
        (key === 'enter' || key === ' ') &&
        e.target instanceof HTMLElement &&
        e.target.closest('button:focus-visible,a:focus-visible')
      )
        return
      if (key === 'enter' && selected) next()
      else if (key === ' ' && canPlay(mode, !!selected)) speak(item.word)
      else if (key === 's') save(item)
      else if (!selected && key === 'h') toggleHint()
      else if (!selected && (key === '0' || key === 'x')) submit(null)
      else if (!selected && mode !== 'spelling' && /^[a-d1-4]$/.test(key)) {
        submit(options['abcd1234'.indexOf(key) % 4].word)
      } else if (!selected && mode === 'spelling' && key === 'enter') input.current?.focus()
      else return
      e.preventDefault()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })
  const finishExtra = () => {
    update((old) => ({ ...old, extra: null }))
    notify(t('已回到单词练习', 'Back to your regular practice'))
  }
  return (
    <section
      className={'sheet quiz' + (selected ? ' reviewed' : '') + ' type-' + mode}
      aria-label={t('单词练习', 'Vocabulary practice')}
    >
      <div className="quiz-top">
        <button
          className="book-choice picker"
          aria-haspopup={round.scope === 'daily' ? 'dialog' : undefined}
          onClick={() => (round.scope === 'daily' ? open('exams') : finishExtra())}
        >
          {round.scope === 'daily' ? (
            <>
              <strong>{examInfo[round.book].code}</strong>
              <span className="book-long">{t(examInfo[round.book].short, 'vocabulary')}</span>
              <ChevronDown size={15} />
            </>
          ) : (
            <>
              <span>{deckTitle}</span>
              <X size={16} />
            </>
          )}
        </button>
        <i className="divider" />
        <button className="mode-choice picker" aria-haspopup="dialog" onClick={() => open('modes')}>
          <span className="mode-long">{modeText}</span>
          <span className="mode-short">{t(modeLabels[round.mode][0], mobileLabel[round.mode])}</span>
          <ChevronDown size={15} />
        </button>
        <button
          className="progress-row"
          onClick={() => open('history')}
          aria-haspopup="dialog"
          title={t('本组答题记录', 'Session history')}
          aria-label={currentNumber + '/' + questionTotal + t('，查看本组答题记录', ', view session history')}
        >
          <svg width="120" height="12" viewBox="0 0 120 12" aria-hidden="true">
            <path d="M0 6H120" stroke="var(--hair)" strokeWidth="3" strokeDasharray={dash} />
            <path
              d={'M0 6H' + (step * (round.index + 1) - gap)}
              stroke="currentColor"
              strokeWidth="5"
              strokeDasharray={dash}
            />
          </svg>
          <span className="question-count">
            <b>{currentNumber}</b>
            <span>/</span>
            {questionTotal}
          </span>
        </button>
      </div>
      <div className="prompt-wrap" aria-live="polite" aria-atomic="true">
        <Prompt item={item} mode={mode} reveal={!!selected} t={t} />
        <PlateArt entry={item} round={round} conceal={mode !== 'meaning' && !selected} />
      </div>

      {showHint && <Hint item={item} mode={mode} t={t} />}

      {mode === 'spelling' ? (
        !selected && (
          <form
            className="spelling"
            onSubmit={(e) => {
              e.preventDefault()
              submit(guess)
            }}
          >
            <input
              type="text"
              ref={input}
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') input.current?.blur()
              }}
              placeholder={t('输入英文单词', 'Type the word')}
              aria-label={t('拼写单词', 'Spell the word')}
              lang="en"
              inputMode="text"
              maxLength={55}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck="false"
            />
            <button className="primary" type="submit" disabled={!guess.trim()}>
              {t('检查', 'Check')}
              <CornerDownLeft size={17} />
            </button>
          </form>
        )
      ) : (
        <div
          className="options"
          role="group"
          aria-label={
            mode === 'meaning' || mode === 'listen'
              ? t('选择正确的中文释义', 'Choose the correct Chinese meaning')
              : t('选择正确的英文单词', 'Choose the correct English word')
          }
        >
          {options.map((word, i) => {
            const zh = mode === 'meaning' || mode === 'listen'
            const name = zh ? word.meaning : word.word
            const right = selected && word === item
            const wrong = selected && !right && selected.given === word.word
            return (
              <button
                key={word.word}
                disabled={!!selected}
                className={
                  'option' +
                  (right ? ' right' : wrong ? ' wrong' : '') +
                  (!zh ? ' english' : '') +
                  (name.length > 9 ? ' long' : '')
                }
                onClick={() => submit(word.word)}
              >
                <span className="letter">{'ABCD'[i]}</span>
                <span className="choice-label" lang={zh ? 'zh-CN' : 'en'}>
                  {name}
                </span>
                <span className="choice-mark" aria-hidden="true">
                  {right ? <Check size={15} /> : wrong ? <X size={15} /> : null}
                </span>
              </button>
            )
          })}
        </div>
      )}
      {selected ? (
        <div ref={after} className="after" role="status">
          <Feedback item={item} selected={selected} t={t} />
          <div className="result-actions">
            {auto ? (
              <button className="plain" onClick={() => setReady(false)}>
                {t('暂停自动继续', 'Pause auto-next')}
              </button>
            ) : (
              <InspectWord entry={item}>{t('单词详情', 'Word details')}</InspectWord>
            )}
            <button className="primary continue" onClick={next}>
              {last ? t('查看结果', 'See results') : t('下一题', 'Next')} <ArrowRight size={19} />
            </button>
          </div>
        </div>
      ) : (
        <div className="quiz-bottom">
          <button
            className={'prompt-action hint-link' + (showHint ? ' active' : '')}
            onClick={toggleHint}
            aria-expanded={showHint}
          >
            <Lightbulb size={19} />
            {showHint ? t('收起提示', 'Hide hint') : t('提示', 'Hint')}
          </button>
          <button className="prompt-action unsure" onClick={() => submit(null)}>
            <CircleHelp size={18} />
            {t('不认识', "Don't know")}
          </button>
          <button
            className="icon-button keys"
            onClick={() => open('keys')}
            aria-label={t('键盘快捷键', 'Keyboard shortcuts')}
            title={t('键盘快捷键', 'Keyboard shortcuts')}
          >
            <Keyboard size={21} />
          </button>
        </div>
      )}
      {focus && (
        <button className="exit-focus" onClick={toggleFocus} aria-label={focusLabel} title={focusLabel}>
          <Minimize size={19} />
          {focusLabel}
        </button>
      )}
    </section>
  )
}

function canPlay(mode: Exercise, revealed: boolean) {
  return revealed || mode === 'meaning' || mode === 'listen' || mode === 'spelling'
}
// Keep short words at the book's display size. Only reduce the type when the
// natural width of the glyphs requires it, including the first font swap.
function Headword({ word }: { word: string }) {
  const title = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const node = title.current!
    const span = node.firstElementChild as HTMLElement
    let disposed = false
    function measure() {
      if (disposed || !node.clientWidth) return
      span.style.fontSize = ''
      const size = parseFloat(getComputedStyle(node).fontSize)
      const natural = span.getBoundingClientRect().width
      if (natural > node.clientWidth - 1)
        span.style.fontSize = Math.max(15, (size * (node.clientWidth - 2)) / natural) + 'px'
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    document.fonts?.ready.then(measure)
    return () => {
      disposed = true
      observer.disconnect()
    }
  }, [word])
  return (
    <h1 ref={title} lang="en" className={word.length >= 13 ? 'very-long' : undefined}>
      <span>{word}</span>
    </h1>
  )
}
function Prompt({ mode, item, reveal, t }: { mode: Exercise; item: Word; reveal: boolean; t: T }) {
  if (!reveal) {
    if (mode === 'listen')
      return (
        <div className="listen-prompt">
          <Speaker entry={item} large conceal />
          <h1>{t('听发音，选择正确释义', 'Listen and choose the meaning')}</h1>
          <Save entry={item} conceal />
        </div>
      )
    if (mode === 'cloze')
      return (
        <div className="sentence-prompt">
          <h1>
            <Marked entry={item} blank />
          </h1>
          <div className="sub-prompt">
            <p lang="zh-CN">{item.translation}</p>
            <Save entry={item} conceal />
          </div>
        </div>
      )
    if (mode === 'reverse' || mode === 'spelling')
      return (
        <div className="translation-prompt">
          <h1 lang="zh-CN">{item.meaning}</h1>
          <div className="sub-prompt">
            <em>{item.pos}</em>
            {mode === 'spelling' ? (
              <Speaker entry={item} conceal />
            ) : (
              <span>{t('请选择对应的英文单词', 'Choose the matching word')}</span>
            )}
            <Save entry={item} conceal />
          </div>
        </div>
      )
  }
  return (
    <div className="word-prompt">
      <Headword word={item.word} />
      <div className="pronunciation">
        <em lang="en">{item.pos}</em>
        <span className="ipa" lang="en-fonipa">
          /{item.ipa}/
        </span>
        <Speaker entry={item} />
        <Save entry={item} />
      </div>
    </div>
  )
}
function Hint({ mode, item, t }: { mode: Exercise; item: Word; t: T }) {
  let text
  if (mode === 'meaning' && item.sentence) text = <Marked entry={item} />
  else if (mode === 'listen') text = <span lang="en">/{item.ipa}/</span>
  else if (mode === 'meaning')
    text = (
      <span>
        {item.pos} {t('释义以「', 'Meaning starts with “')}
        {item.meaning[0]}
        {t('」开头', '”')}
      </span>
    )
  else
    text = (
      <span lang="en">
        {item.pos} · {item.word[0]}
        {' _'.repeat(item.word.length - 1)}
      </span>
    )
  return (
    <div className="hint-box">
      <Lightbulb size={19} />
      {text}
    </div>
  )
}
function Feedback({ item, selected, t }: { item: Word; selected: Answer; t: T }) {
  const { inspect } = useStudy()
  const wrong = selected.given !== null && !selected.correct
  const other = wrong && selected.mode !== 'spelling' ? lookup(selected.given!) : null
  return (
    <div className="feedback">
      <div className="feedback-top">
        <ResultIcon ok={selected.correct} unknown={selected.given === null} />
        <b className={selected.correct ? 'right-text' : wrong ? 'wrong-text' : 'secondary'}>
          {selected.correct
            ? t('回答正确', 'Correct')
            : wrong
              ? t('回答错误', 'Incorrect')
              : t('已加入复习', 'Added to review')}
        </b>
        <span className="meaning">
          <i>{item.pos}</i> <span lang="zh-CN">{item.meaning}</span>
        </span>
      </div>
      {wrong && (
        <p className="comparison">
          {t('你的答案是 ', 'Your answer was ')}
          {other ? (
            <button onClick={() => inspect(other)}>
              {other.word} · {other.meaning}
            </button>
          ) : (
            <b>{selected.given}</b>
          )}
        </p>
      )}
      {item.sentence ? <Example entry={item} /> : <WordExtra entry={item} />}
    </div>
  )
}
function WordExtra({ entry }: { entry: Word }) {
  const { p, t, now } = useStudy()
  const forms = [...new Set(Object.values(entry.forms))]
  return (
    <p className="comparison">
      {entry.senses.length
        ? entry.senses.map(([pos, meaning]) => pos + ' ' + meaning).join(' • ')
        : forms.length
          ? t('相关词形', 'Related forms') + ' · ' + forms.join(' / ')
          : scheduleText(p, entry.word, now, t)}
    </p>
  )
}

function Summary({ round, focus, toggleFocus }: FocusProps & { round: Round }) {
  const { p, update, open, go, t, now } = useStudy()
  const misses = round.answers.filter((a) => !a.correct).map((a) => a.word)
  const hits = round.answers.length - misses.length
  const today = p.days[dayKey(now)]?.ids.length ?? 0
  function resume() {
    if (
      p.extra &&
      p.rounds[p.settings.book] &&
      p.rounds[p.settings.book]!.index < p.rounds[p.settings.book]!.ids.length
    ) {
      update({ ...p, extra: null })
    } else update(setRound(p, daily(p)))
  }
  return (
    <section className="sheet summary">
      <Engraving name="letters" />
      <h1>{t('本组练习完成', 'Session complete')}</h1>
      <p>
        {t(
          '答对 ' + hits + ' / ' + round.ids.length + ' 题，正确率 ',
          hits + ' of ' + round.ids.length + ' correct · ',
        )}
        <b>{Math.round((hits / round.ids.length) * 100)}%</b>
      </p>
      <button className="day-goal" onClick={() => go('stats')}>
        {t('今日已练习 ' + today + ' 个单词', 'Practiced ' + today + ' words today')}
        {today >= p.settings.goal && <Check size={17} />}
        <ArrowRight size={16} />
      </button>
      <div className="summary-actions">
        {misses.length > 0 && (
          <button className="secondary-btn" onClick={() => update(custom(p, misses, 'retry', round.mode))}>
            <RotateCcw size={17} />
            {t('重练错词', 'Retry mistakes')} ({misses.length})
          </button>
        )}
        <button className="primary" onClick={resume}>
          {round.scope === 'daily' ? t('再来一组', 'New session') : t('继续练习', 'Continue')}
          <ArrowRight size={18} />
        </button>
      </div>
      <button className="plain" onClick={() => open('history')}>
        <History size={17} />
        {t('答题记录', 'Review answers')}
      </button>
      {focus && (
        <button className="plain" onClick={toggleFocus}>
          <Eye size={17} />
          {t('退出专注模式', 'Exit focus mode')}
        </button>
      )}
      <button className="plain" onClick={() => open('exams')}>
        {t('切换词库', 'Change deck')} · {examInfo[p.settings.book].code}
      </button>
    </section>
  )
}
