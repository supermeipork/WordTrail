import { useEffect, useRef, useState } from 'react'
import { AppContext, type DialogId, type NotebookTab, type View, type T } from './context'
import { toggleSaved, getRound, type Learner, type Settings } from './learning'
import type { Word } from './bank'
import { loadProfile, readProfile, storageKey } from './storage'
import { playWord, stopSound } from './sound'
import { Navigation, viewLabel } from './ui'
import { Practice } from './Practice'
import { Library, Notebook, Statistics } from './Study'
import { Dialogs } from './Dialogs'

function readView(): View {
  const current = location.hash.slice(1)
  return current === 'library' || current === 'notebook' || current === 'stats' ? current : 'practice'
}
export default function App() {
  const [init] = useState(loadProfile)
  const [p, update] = useState<Learner>(init.profile)
  const [storageIssue, report] = useState(init.issue)
  const [view, setView] = useState<View>(readView)
  const [notebookTab, changeTab] = useState<NotebookTab>('saved')
  const [dialog, show] = useState<DialogId>(null)
  const [detail, detailWord] = useState<Word>()
  const [speaking, playing] = useState<string | null>(null)
  const [message, announce] = useState('')
  const [now, setTime] = useState(() => Date.now())
  const [focus, concentrate] = useState(false)
  const latest = useRef<string>('')
  const toastTimer = useRef<number>(undefined)
  const currentBook = p.settings.book
  const t: T = (zh, en) => (p.settings.locale === 'zh' ? zh : en)
  const round = getRound(p)
  const questionKey = [view, currentBook, round.seed, round.index, round.mode].join('-')

  function notify(text: string) {
    window.clearTimeout(toastTimer.current)
    announce(text)
    if (text) toastTimer.current = window.setTimeout(() => announce(''), 2100)
  }
  function open(id: DialogId) {
    stopSound()
    show(id)
  }
  function inspect(word: Word) {
    detailWord(word)
    open('details')
  }
  function speak(id: string) {
    playWord(
      id,
      p.settings.speed,
      () => playing(null),
      () =>
        notify(
          t(
            '暂时无法播放，请检查网络或设备语音设置',
            'Unable to play. Check your connection or speech settings.',
          ),
        ),
    )
    playing(id)
  }
  function save(e: Word) {
    const saved = p.saved.includes(e.word)
    update((old) => toggleSaved(old, e.word))
    notify(saved ? t('已取消收藏', 'Bookmark removed') : t('已加入生词本', 'Saved to your notebook'))
  }
  function preference(settings: Partial<Settings>) {
    update((old) => ({ ...old, settings: { ...old.settings, ...settings } }))
  }
  function go(to: View, tab?: NotebookTab) {
    if (tab) changeTab(tab)
    announce('')
    open(null)
    if (view !== to) history.pushState(null, '', '#' + to)
    setView(to)
    concentrate(false)
    window.scrollTo({ top: 0 })
  }
  useEffect(() => {
    const onChange = () => {
      setView(readView())
      show(null)
      concentrate(false)
      window.scrollTo({ top: 0 })
    }
    const onUpdate = (event: StorageEvent) => {
      if (event.key !== storageKey || !event.newValue || event.newValue === latest.current) return
      const incoming = readProfile(event.newValue)
      if (incoming) {
        latest.current = event.newValue
        update(incoming)
      }
    }
    const updateTime = () => setTime(Date.now())
    const timer = window.setInterval(updateTime, 30000)
    window.addEventListener('hashchange', onChange)
    window.addEventListener('storage', onUpdate)
    document.addEventListener('visibilitychange', updateTime)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('hashchange', onChange)
      window.removeEventListener('storage', onUpdate)
      document.removeEventListener('visibilitychange', updateTime)
    }
  }, [])
  useEffect(() => {
    try {
      const text = JSON.stringify(p)
      if (latest.current !== text) {
        localStorage.setItem(storageKey, text)
        latest.current = text
        if (storageIssue === 'blocked') report(null)
      }
    } catch {
      report('blocked')
    }
    setTime(Date.now())
  }, [p])
  useEffect(() => {
    document.documentElement.lang = t('zh-CN', 'en')
    document.documentElement.dataset.theme = p.settings.theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', p.settings.theme === 'dark' ? '#191e24' : '#faf7ef')
    document.title = 'WordTrail · ' + viewLabel(view, t)
  }, [p.settings.theme, p.settings.locale, view])
  useEffect(() => {
    return () => stopSound()
  }, [questionKey])
  useEffect(() => {
    if (view === 'practice') window.scrollTo({ top: 0 })
  }, [questionKey])
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (dialog || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return
      if (e.key === 'Escape' && focus) concentrate(false)
      if (e.key === '?' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault()
        open('keys')
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [focus, dialog])
  return (
    <AppContext.Provider
      value={{
        p,
        update,
        preference,
        t,
        view,
        go,
        dialog,
        open,
        inspect,
        speak,
        speaking,
        notify,
        save,
        now,
      }}
    >
      <div
        className={'application ' + view + (focus ? ' focused' : '')}
        data-theme={p.settings.theme}
        lang={t('zh-CN', 'en')}
      >
        {!focus && <Navigation focus={() => concentrate(true)} />}
        {storageIssue && (
          <div className="storage-warning" role="alert">
            {storageIssue === 'blocked'
              ? t(
                  '浏览器无法保存进度，请在离开前到设置中备份。',
                  'Your browser cannot save progress. Back up in settings before leaving.',
                )
              : t(
                  '上次的学习记录无法读取，已在本机保留原始数据。',
                  'Unable to load progress. Your original data is retained on this device.',
                )}
          </div>
        )}
        <main id="content">
          {view === 'practice' ? (
            <Practice focus={focus} toggleFocus={() => concentrate((x) => !x)} />
          ) : view === 'library' ? (
            <Library />
          ) : view === 'notebook' ? (
            <Notebook tab={notebookTab} setTab={changeTab} />
          ) : (
            <Statistics />
          )}
        </main>
        {dialog && <Dialogs key={dialog} detail={detail} />}
        <div role="status" className={'toast' + (message ? ' visible' : '')}>
          {message}
        </div>
      </div>
    </AppContext.Provider>
  )
}
