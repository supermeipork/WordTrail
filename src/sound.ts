let playing: HTMLAudioElement | undefined
let sequence = 0
let finish: (() => void) | undefined
let utterance: SpeechSynthesisUtterance | undefined

export function stopSound() {
  sequence++
  if (playing) {
    playing.pause()
    playing.removeAttribute('src')
    playing = undefined
  }
  if (utterance && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    utterance = undefined
  }
  finish?.()
  finish = undefined
}

// The browser's built-in voice is a fallback if an uncached clip is requested offline.
export function playWord(word: string, speed: number, done: () => void, failed: () => void) {
  stopSound()
  const token = sequence
  const end = () => {
    if (token !== sequence) return
    done()
    finish = undefined
    playing = undefined
    utterance = undefined
  }
  const fail = () => {
    if (token !== sequence) return
    end()
    failed()
  }
  let retry = false
  function fallback() {
    if (token !== sequence || retry) return
    retry = true
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return fail()
    try {
      const speech = new SpeechSynthesisUtterance(word)
      utterance = speech
      speech.lang = 'en-US'
      speech.rate = speed * 0.9
      const voice = window.speechSynthesis.getVoices().find((v) => v.lang === 'en-US')
      if (voice) speech.voice = voice
      speech.onend = end
      speech.onerror = fail
      window.speechSynthesis.speak(speech)
    } catch {
      fail()
    }
  }
  finish = done
  const audio = new Audio('/audio/' + encodeURIComponent(word) + '.mp3')
  playing = audio
  audio.playbackRate = speed
  audio.onended = end
  audio.onerror = fallback
  audio.play().catch(fallback)
}
