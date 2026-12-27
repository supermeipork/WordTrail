import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import { type Learner, type Settings } from './learning'
import type { Word } from './bank'

export type View = 'practice' | 'library' | 'notebook' | 'stats'
export type NotebookTab = 'saved' | 'missed' | 'due' | 'corrected'
export type DialogId = 'settings' | 'keys' | 'exams' | 'modes' | 'details' | 'add' | 'history' | null
export type T = (zh: string, en: string) => string
type Store = {
  p: Learner
  update: Dispatch<SetStateAction<Learner>>
  preference: (pref: Partial<Settings>) => void
  t: T
  view: View
  go: (view: View, tab?: NotebookTab) => void
  dialog: DialogId
  open: (dialog: DialogId) => void
  inspect: (word: Word) => void
  speak: (id: string) => void
  speaking: string | null
  notify: (message: string) => void
  save: (word: Word) => void
  now: number
}
export const AppContext = createContext<Store | null>(null)
export function useStudy() {
  const store = useContext(AppContext)
  if (!store) throw new Error('Missing study context')
  return store
}
