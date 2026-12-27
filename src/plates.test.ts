import { it, expect } from 'vitest'
import { entries, lookup } from './bank'
import { freshLearner, getRound } from './learning'
import { plateFor } from './plates'

const base = { ...getRound(freshLearner()), seed: 73, ids: ['coherent', 'acquire', 'industrialization'] }

it('keeps both authored book plates and their individual phrases on consecutive questions', () => {
  expect(plateFor(lookup('coherent'), base, false)).toEqual({ name: 'book', label: 'A coherent argument' })
  const r = { ...base, index: 1 }
  expect(plateFor(lookup('acquire'), r, false)).toEqual({ name: 'book', label: 'To acquire knowledge' })
  expect(plateFor(lookup('acquire'), r, true)).toEqual({ name: 'book', label: 'A ribbon between pages' })
})

it('anchors an unillustrated word to its exam and part of speech and a study object', () => {
  const r = { ...base, index: 2 }
  const plate = plateFor(lookup('industrialization'), r, false)
  expect(['quill', 'letters', 'watch']).toContain(plate.name)
  expect(plate.label).toBe('TOEFL · Noun')
  expect(plateFor(lookup('industrialization'), r, true)).toEqual(plate)
})

it('never gives away a concealed answer in a caption', () => {
  for (const entry of entries) {
    const r = { ...base, ids: [entry.word] }
    const { label } = plateFor(entry, r, true)
    if (new RegExp('\\b' + entry.word + '\\b', 'i').test(label)) throw Error(entry.word + ' in ' + label)
  }
})
