// Voz con Web Speech API. El idioma lo decide cada actividad.
export const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
export const voicesFor = (lang) =>
  supported ? window.speechSynthesis.getVoices().filter(v => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()) : []
export function speak(text, lang, settings) {
  if (!supported) return
  const s = window.speechSynthesis
  s.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  const list = voicesFor(lang)
  const v = list.find(x => x.name === settings.voices[lang]) || list[0]
  if (v) u.voice = v
  u.rate = settings.rate
  s.speak(u)
}
export const stop = () => supported && window.speechSynthesis.cancel()
