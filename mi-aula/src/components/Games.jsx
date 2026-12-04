import React, { useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icon.jsx'

export const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }
const sample = (a, n) => shuffle(a).slice(0, n)
const Hear = ({ onClick, label = 'Listen' }) => <button className="btn hear" onClick={onClick}>🔊 {label}</button>
const TXT = {
  es: {
    hear: 'Escuchar', repeat: 'Escuchar / repetir', listenHint: 'Toca cada dibujo para escucharlo',
    finish: '¡Terminado!', chooseHint: 'Mira, escucha y elige la respuesta correcta.',
    noVoice: 'No hay voz disponible. Un adulto puede leer:', count: 'de',
    veryGood: '🌟 ¡Muy bien!', tryAgain: '💪 Casi. Prueba otra vez.',
    matchHint: 'Toca una palabra y después su dibujo.',
    spellHint: 'Arrastra las letras para completar la palabra.',
    sortHint: 'Arrastra cada ficha a su cesta.',
    orderHint: 'Toca las fichas en orden, empezando por el primero.',
    whoHint: 'Escucha la descripción y toca la cara correcta.'
  },
  en: {
    hear: 'Listen', repeat: 'Listen / repeat', listenHint: 'Tap each picture to hear the word',
    finish: 'Finished!', chooseHint: 'Look, listen and choose the correct answer.',
    noVoice: 'No voice is available. An adult can read:', count: 'of',
    veryGood: '🌟 Well done!', tryAgain: '💪 Almost! Try again.',
    matchHint: 'Tap a word and then its picture.',
    spellHint: 'Drag the letters to complete the word.',
    sortHint: 'Drag each card into the correct basket.',
    orderHint: 'Tap the cards in order, starting with the first one.',
    whoHint: 'Listen to the description and tap the correct face.'
  }
}
const tx = (lang, key) => (TXT[lang] || TXT.es)[key]

function Feedback({ state, lang = 'es' }) {
  const message = state === 'ok' ? tx(lang, 'veryGood') : state === 'no' ? tx(lang, 'tryAgain') : ''
  return <p className={'feedback ' + (state || '')} role="status">{message}</p>
}

function useFeedback() {
  const [state, set] = useState(null)
  const mistakes = useRef(0), busy = useRef(false)
  const wrong = () => { mistakes.current++; set('no') }
  const right = (next) => { busy.current = true; set('ok'); setTimeout(() => { busy.current = false; set(null); next() }, 650) }
  return { state, set, mistakes, busy, wrong, right }
}

function Listen({ activity, say, done, lang = 'es' }) {
  const [heard, setHeard] = useState([])
  return <>
    <div className="grid">{activity.words.map(w =>
      <button key={w.word} className={'card' + (heard.includes(w.word) ? ' seen' : '')} onClick={() => { say(w.word); setHeard(h => h.includes(w.word) ? h : [...h, w.word]) }}>
        <Icon icon={w.icon}/><b>{w.label || w.word}</b>
      </button>)}
    </div>
    <p className="hint">{tx(lang, 'listenHint')} ({heard.length}/{activity.words.length})</p>
    <button className="btn primary" disabled={heard.length < activity.words.length} onClick={() => done(0, activity.words.length)}>{tx(lang, 'finish')}</button>
  </>
}

// Preguntas de elegir: sirve para "escucha y elige", cuestionarios y matemáticas
function Choose({ rounds, say, done, noVoice: p_noVoice, lang = 'es' }) {
  const [i, setI] = useState(0)
  const f = useFeedback()
  const r = rounds[i]
  useEffect(() => { say(r.say) }, [i])
  const answer = (o) => {
    if (f.busy.current) return
    if (o.value !== r.answer) return f.wrong()
    f.right(() => i + 1 < rounds.length ? setI(i + 1) : done(f.mistakes.current, rounds.length))
  }
  return <>
    <p className="count">{i + 1} {tx(lang, 'count')} {rounds.length}</p>
    <div className="question">
      {r.icon && <Icon icon={r.icon}/>}
      {r.visual}
      {r.text && <h3>{r.text}</h3>}
      <Hear onClick={() => say(r.say)} label={tx(lang, 'repeat')}/>
      {p_noVoice && <p className="note">{tx(lang, 'noVoice')} <b>{r.say}</b></p>}
    </div>
    <div className="grid options">{r.options.map(o =>
      <div key={i + '-' + o.value} className="opt">
        <button className="card" data-correct={o.value === r.answer} onClick={() => answer(o)} aria-label={o.label || o.value}>
          {o.icon ? <Icon icon={o.icon}/> : <b className="big-text">{o.value}</b>}
        </button>
        {!o.icon && <button className="mini" onClick={() => say(String(o.value))} aria-label={'Escuchar ' + o.value}>🔊</button>}
      </div>)}
    </div>
    <Feedback state={f.state} lang={lang}/>
  </>
}

function Pick(p) {
  const rounds = useMemo(() => sample(p.activity.words, p.level === 1 ? 4 : 6).map(w => ({
    say: w.word, answer: w.word,
    options: shuffle([w, ...sample(p.activity.words.filter(x => x.word !== w.word && x.icon !== w.icon), p.level === 1 ? 1 : 3)]).map(o => ({ value: o.word, icon: o.icon }))
  })), [])
  return <Choose {...p} rounds={rounds}/>
}
function Quiz(p) {
  const rounds = useMemo(() => shuffle(p.activity.questions).map(q => {
    const opts = p.level === 1 && q.options.length > 2 ? shuffle([q.answer, sample(q.options.filter(o => o !== q.answer), 1)[0]]) : q.options
    return { say: q.say, icon: q.icon === '❓' ? null : q.icon, text: q.prompt, answer: q.answer, options: opts.map(value => ({ value })) }
  }), [])
  return <Choose {...p} rounds={rounds}/>
}
export function mathRound(kind, level) {
  const n = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
  const dots = (k, c = '🍓') => <span className="dots">{c.repeat(k)}</span>
  const opts = (answer, min, max) => {
    const s = new Set([answer])
    while (s.size < (level === 1 ? 2 : 4)) s.add(n(min, max))
    return shuffle([...s]).map(value => ({ value }))
  }
  if (kind === 'count19') { const a = n(1, 19); return { say: `¿Cuántos elementos hay? ${a}`, text: '¿Cuántos hay?', visual: dots(a), answer: a, options: opts(a, 0, 19) } }\n  if (kind === 'count') { const a = n(1, level === 1 ? 6 : 10); return { say: '¿Cuántas fresas hay?', text: '¿Cuántas hay?', visual: dots(a), answer: a, options: opts(a, 0, 10) } }
  if (kind === 'greater') { const a = n(0, 9); let b = n(0, 9); while (b === a) b = n(0, 9); return { say: '¿Qué número es mayor?', text: '¿Qué número es mayor?', answer: Math.max(a, b), options: shuffle([a, b]).map(value => ({ value })) } }
  if (kind === 'add19') { const a = n(1, 10), b = n(1, 19 - a), t = a + b; return { say: `¿Cuánto es ${a} más ${b}?`, text: `${a} + ${b}`, visual: <>{dots(a)} {dots(b, '🍋')}</>, answer: t, options: opts(t, 0, 19) } }\n  if (kind === 'sub19') { const a = n(2, 19), b = n(1, a - 1); return { say: `¿Cuánto es ${a} menos ${b}?`, text: `${a} − ${b}`, visual: level === 1 ? dots(a) : null, answer: a - b, options: opts(a - b, 0, 19) } }\n  if (kind === 'add') { const t = n(2, level === 1 ? 6 : 10), a = n(1, t - 1), b = t - a; return { say: `¿Cuánto es ${a} más ${b}?`, text: `${a} + ${b}`, visual: <>{dots(a)} {dots(b, '🍋')}</>, answer: t, options: opts(t, 0, 10) } }
  if (kind === 'sub') { const a = n(2, level === 1 ? 6 : 10), b = n(1, a - 1); return { say: `¿Cuánto es ${a} menos ${b}?`, text: `${a} − ${b}`, visual: level === 1 ? dots(a) : null, answer: a - b, options: opts(a - b, 0, 10) } }
  if (kind === 'tens') { const u = n(1, 9); return { say: `Una decena y ${u === 1 ? 'una unidad' : u + ' unidades'}. ¿Qué número es?`, text: '¿Qué número es?', visual: <span className="blocks"><i className="ten"/>{Array.from({ length: u }, (_, k) => <i key={k} className="one"/>)}</span>, answer: 10 + u, options: opts(10 + u, 10, 19) } }
  const x = n(1, level === 1 ? 9 : 18), after = Math.random() < 0.5
  const ans = after ? x + 1 : x - 1, t = `¿Qué número va ${after ? 'después' : 'antes'} del ${x}?`
  return { say: t, text: t, answer: ans, options: opts(ans, 0, 19) }
}
function Maths(p) {
  const rounds = useMemo(() => Array.from({ length: p.level === 1 ? 5 : 7 }, () => mathRound(p.activity.kind, p.level)), [])
  return <Choose {...p} rounds={rounds}/>
}

function Match({ activity, level, say, done, lang = 'es' }) {
  const words = useMemo(() => {
    const seen = new Set()
    return shuffle(activity.words).filter(w => !seen.has(w.icon) && seen.add(w.icon)).slice(0, level === 1 ? 3 : 5)
  }, [])
  const right = useMemo(() => shuffle(words), [])
  const [sel, setSel] = useState(null), [ok, setOk] = useState([])
  const f = useFeedback()
  const target = (w) => {
    if (!sel) return
    if (sel !== w.word) { f.wrong(); setSel(null); return }
    const n = [...ok, w.word]; setOk(n); setSel(null); f.set('ok')
    if (n.length === words.length) setTimeout(() => done(f.mistakes.current, words.length), 650)
  }
  return <>
    <p className="hint">{tx(lang, 'matchHint')}</p>
    <div className="match">
      <div>{words.map(w => <button key={w.word} data-word={w.word} className={'card word' + (sel === w.word ? ' sel' : '')} disabled={ok.includes(w.word)} onClick={() => { setSel(w.word); say(w.word) }}>{w.word}</button>)}</div>
      <div>{right.map(w => <button key={w.word} data-target={w.word} className={'card' + (ok.includes(w.word) ? ' seen' : '')} disabled={ok.includes(w.word)} onClick={() => target(w)} aria-label={'dibujo ' + (ok.includes(w.word) ? w.word : '')}><Icon icon={w.icon}/></button>)}</div>
    </div>
    <Feedback state={f.state} lang={lang}/>
  </>
}

// Ficha arrastrable (ratón y dedo). También funciona tocando ficha y destino.
function Tile({ id, children, selected, onSelect, onDrop }) {
  const start = useRef(null)
  const [off, setOff] = useState(null)
  return <button className={'tile' + (selected ? ' sel' : '') + (off ? ' dragging' : '')} data-tile={id}
    style={off ? { transform: `translate(${off[0]}px, ${off[1]}px)` } : null}
    onPointerDown={e => { start.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId) }}
    onPointerMove={e => { if (!start.current) return; const d = [e.clientX - start.current[0], e.clientY - start.current[1]]; if (off || Math.hypot(...d) > 8) setOff(d) }}
    onPointerUp={e => {
      if (!start.current) return
      start.current = null
      if (!off) return
      setOff(null)
      const zone = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.dataset?.zone !== undefined)
      if (zone) onDrop(zone.dataset.zone)
    }}
    onPointerCancel={() => { start.current = null; setOff(null) }}
    onClick={() => onSelect()}>{children}</button>
}

function Spell({ activity, level, say, done, lang = 'es' }) {
  const words = useMemo(() => sample(activity.words, level === 1 ? 3 : 4), [])
  const [i, setI] = useState(0)
  const word = words[i].word
  // nivel 1: faltan 2 letras; nivel 2: se escribe la palabra entera
  const gaps = useMemo(() => level === 1 ? sample([...word].map((_, k) => k), Math.min(2, word.length)).sort((a, b) => a - b) : [...word].map((_, k) => k), [i])
  const tiles = useMemo(() => shuffle(gaps.map((g, k) => ({ id: i + '-' + k, ch: word[g] }))), [i])
  const [filled, setFilled] = useState({}), [sel, setSel] = useState(null)
  const f = useFeedback()
  const place = (tile, pos) => {
    if (f.busy.current || !tile || filled[pos] || !gaps.includes(+pos)) return
    setSel(null)
    if (tile.ch !== word[+pos]) return f.wrong()
    const n = { ...filled, [pos]: tile.id }; setFilled(n); f.set(null)
    if (Object.keys(n).length === gaps.length) { say(word); f.right(() => { if (i + 1 < words.length) { setFilled({}); setI(i + 1) } else done(f.mistakes.current, words.length) }) }
  }
  return <>
    <p className="count">{i + 1} de {words.length}</p>
    <div className="question"><Icon icon={words[i].icon}/><Hear onClick={() => say(word)} label={tx(lang, 'repeat')}/></div>
    <div className="slots">{[...word].map((c, k) => gaps.includes(k)
      ? <button key={i + '-' + k} className={'slot' + (filled[k] ? ' full' : '')} data-zone={k} data-need={c} onClick={() => place(sel, k)} aria-label={'hueco ' + (k + 1)}>{filled[k] ? c : ''}</button>
      : <span key={i + '-' + k} className="slot fixed">{c}</span>)}
    </div>
    <p className="hint">{tx(lang, 'spellHint')}</p>
    <div className="tray">{tiles.filter(t => !Object.values(filled).includes(t.id)).map(t =>
      <Tile key={t.id} id={t.ch} selected={sel?.id === t.id} onSelect={() => setSel(t)} onDrop={z => place(t, z)}>{t.ch}</Tile>)}
    </div>
    <Feedback state={f.state} lang={lang}/>
  </>
}

function Sort({ activity, say, done, lang = 'es' }) {
  const items = useMemo(() => shuffle(activity.items.map(([text, bin]) => ({ text, bin }))), [])
  const [placed, setPlaced] = useState([]), [sel, setSel] = useState(null)
  const f = useFeedback()
  const place = (t, bin) => {
    if (!t || placed.includes(t.text)) return
    setSel(null)
    if (t.bin !== +bin) return f.wrong()
    const n = [...placed, t.text]; setPlaced(n); f.set('ok')
    if (n.length === items.length) setTimeout(() => done(f.mistakes.current, items.length), 650)
  }
  return <>
    <p className="hint">{tx(lang, 'sortHint')}</p>
    <div className="tray">{items.filter(t => !placed.includes(t.text)).map(t =>
      <Tile key={t.text} id={t.text} selected={sel?.text === t.text} onSelect={() => { setSel(t); say(t.text) }} onDrop={z => place(t, z)}>{t.text}</Tile>)}
    </div>
    <div className="bins">{activity.bins.map((b, k) =>
      <button key={b} className="bin" data-zone={k} onClick={() => place(sel, k)}><h3>🧺 {b}</h3>{items.filter(t => t.bin === k && placed.includes(t.text)).map(t => <span key={t.text} className="chip">{t.text}</span>)}</button>)}
    </div>
    <Feedback state={f.state} lang={lang}/>
  </>
}

function Order({ activity, say, done, lang = 'es' }) {
  const seq = activity.sequence
  const mixed = useMemo(() => shuffle(seq), [])
  const [n, setN] = useState(0)
  const f = useFeedback()
  const tap = (x) => {
    say(x)
    if (x !== seq[n]) return f.wrong()
    setN(n + 1); f.set('ok')
    if (n + 1 === seq.length) setTimeout(() => done(f.mistakes.current, seq.length), 650)
  }
  return <>
    <p className="hint">{tx(lang, 'orderHint')}</p>
    <ol className="done-list">{seq.slice(0, n).map(x => <li key={x} className="chip">{x}</li>)}</ol>
    <div className="tray">{mixed.filter(x => seq.indexOf(x) >= n).map(x => <button key={x} className="tile" data-seq={seq.indexOf(x)} onClick={() => tap(x)}>{x}</button>)}</div>
    <Feedback state={f.state} lang={lang}/>
  </>
}

function Who(p) {
  const rounds = useMemo(() => shuffle(p.activity.kids).map(k => ({
    say: k.say, answer: k.icon, text: p.level === 2 ? null : k.say,
    options: shuffle([k, ...sample(p.activity.kids.filter(x => x !== k), p.level === 1 ? 1 : 3)]).map((o, n) => ({ value: o.icon, icon: o.icon, label: 'dibujo ' + (n + 1) }))
  })), [])
  return <Choose {...p} rounds={rounds}/>
}

export const games = { who: Who, listen: Listen, pick: Pick, quiz: Quiz, math: Maths, match: Match, spell: Spell, sort: Sort, order: Order }
export const instructions = {
  listen: { es: 'Mira los dibujos y toca cada uno para escucharlo.', en: 'Look at the pictures and tap each one to hear the word.' },
  pick: { es: 'Escucha y toca el dibujo correcto.', en: 'Listen and tap the correct picture.' },
  quiz: { es: 'Mira, escucha y elige la respuesta correcta.', en: 'Look, listen and choose the correct answer.' },
  math: { es: 'Cuenta, piensa y elige la respuesta.', en: 'Count, think and choose the answer.' },
  match: { es: 'Toca una palabra y después su dibujo.', en: 'Tap a word and then its picture.' },
  spell: { es: 'Arrastra las letras para completar la palabra.', en: 'Drag the letters to complete the word.' },
  sort: { es: 'Arrastra cada ficha a su cesta.', en: 'Drag each card into the correct basket.' },
  order: { es: 'Toca las fichas en orden.', en: 'Tap the cards in the correct order.' },
  who: { es: 'Escucha la descripción y toca la cara correcta.', en: 'Listen to the description and tap the correct face.' }
}
