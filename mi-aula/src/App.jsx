import React, { useEffect, useRef, useState } from 'react'
import { allSubjects, subjects, vowels, allActivities } from './data/library.js'
import { load, save, today, starsFor } from './storage.js'
import { speak, stop, supported, voicesFor } from './speech.js'
import { games, instructions } from './components/Games.jsx'
import Adults, { VoiceSettings } from './components/Adults.jsx'

const REWARDS = [[3,'🐣','Pollito'],[10,'🦋','Mariposa'],[20,'🐬','Delfín'],[35,'🦄','Unicornio'],[50,'🚀','Cohete'],[75,'👑','Corona']]

// Horario escolar (lunes a viernes), solo con las asignaturas de la app
const TIMETABLE = { 1: ['lengua','mates','ingles','natural'], 2: ['social','ingles','mates','lengua'], 3: ['mates','lengua','ingles'], 4: ['natural','ingles','lengua','mates'], 5: ['mates','social','lengua','ingles'] }

// Tres actividades al día: una de vocales y dos de asignaturas del horario; priorizan lo no hecho
export function daily(profile, date) {
  const seed = [...date + profile.id].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7)
  const before = new Set(profile.log.filter(l => l.date < date).map(l => l.id))
  const day = new Date(date + 'T12:00').getDay()
  const ids = TIMETABLE[day] || subjects.map(s => s.id)
  const chosen = ['vocales', ids[seed % ids.length], ids[(seed + 1) % ids.length]]
  return chosen.map(sid => {
    const all = allActivities.filter(a => a.subject.id === sid)
    const fresh = all.filter(a => !before.has(a.id))
    const list = fresh.length ? fresh : all
    return list[seed % list.length]
  })
}

function Activity({ activity, level, settings, onDone, back, next }) {
  const lang = activity.lang || activity.unit.lang || activity.subject.lang
  const resolved = lang === 'en' ? settings.english : lang
  const english = lang === 'en' || lang === 'en-GB' || lang === 'en-US'
  const say = (t) => speak(String(t), resolved, settings)
  const ui = english ? { back: '← Back', instructions: '🔊 Instructions', stop: '⏹ Stop', completed: 'Activity completed!', noMistakes: 'No mistakes!', corrected: 'You corrected', mistake: 'mistake', mistakes: 'mistakes', repeat: '🔁 Try again', continue: 'Continue', help: 'Need help in Spanish?' } : { back: '← Volver', instructions: '🔊 Instrucciones', stop: '⏹ Detener', completed: '¡Actividad terminada!', noMistakes: '¡Sin ningún fallo!', corrected: 'Has corregido', mistake: 'fallo', mistakes: 'fallos', repeat: '🔁 Repetir', continue: 'Continuar', help: '¿Necesitas ayuda en español?' }
  const [run, setRun] = useState(0), [result, setResult] = useState(null)
  const started = useRef(Date.now())
  useEffect(() => stop, [])
  const Game = games[activity.type]
  const noVoice = !supported || (window.speechSynthesis.getVoices().length > 0 && voicesFor(resolved).length === 0)
  const done = (mistakes, total) => {
    const stars = starsFor(mistakes, total)
    setResult({ stars, mistakes })
    onDone({ id: activity.id, stars, mistakes, seconds: Math.round((Date.now() - started.current) / 1000), date: today() })
  }
  return <main>
    <button className="btn" onClick={back}>{ui.back}</button>
    <h2>{activity.title}</h2>
    <p className="hint">{activity.unit.title} · {resolved}</p>
    <div className="row center">
      <button className="btn hear" onClick={() => speak(instructions[activity.type][english ? 'en' : 'es'], resolved, settings)}>{ui.instructions}</button>
      <button className="btn" onClick={stop}>{ui.stop}</button>
    </div>
    {result ? <section className="panel result">
      <p className="stars">{'⭐'.repeat(result.stars)}</p>
      <h2>{ui.completed}</h2>
      <p>{result.mistakes === 0 ? ui.noMistakes : `${ui.corrected} ${result.mistakes} ${result.mistakes === 1 ? ui.mistake : ui.mistakes}.`}</p>
      <div className="row center">
        <button className="btn" onClick={() => { setResult(null); setRun(run + 1); started.current = Date.now() }}>{ui.repeat}</button>
        <button className="btn primary" onClick={next}>{ui.continue}</button>
      </div>
    </section> : <Game key={run} noVoice={noVoice} activity={activity} level={level} say={say} done={done} lang={english ? 'en' : 'es'}/>}
  </main>
}

export default function App() {
  const [data, setData] = useState(load)
  const [pid, setPid] = useState(null)
  const [view, setView] = useState({ name: 'welcome' })
  useEffect(() => save(data), [data])
  const profile = data.profiles.find(p => p.id === pid)
  const go = (name, extra = {}) => { stop(); setView({ name, ...extra }); window.scrollTo(0, 0) }
  // solo la primera vez al día que se completa una actividad suma todas sus estrellas; repetir suma la mejora
  const record = (entry) => setData(d => ({ ...d, profiles: d.profiles.map(p => {
    if (p.id !== pid) return p
    const best = Math.max(0, ...p.log.filter(l => l.id === entry.id && l.date === entry.date).map(l => l.stars))
    return { ...p, stars: p.stars + Math.max(0, entry.stars - best), log: [...p.log, entry].slice(-500) }
  }) }))

  if (view.name === 'welcome' || (!profile && view.name !== 'adults')) return <main className="welcome">
    <p className="hero" aria-hidden="true">🏫🌈</p>
    <h1>Mi Aula</h1>
    <p>¿Quién va a aprender hoy?</p>
    <div className="grid">{data.profiles.map(p => <button key={p.id} className="card profile" onClick={() => { setPid(p.id); go('home') }}>
      <span className="icon emoji">{p.avatar}</span><b>{p.name || 'Sin nombre'}</b><small>Nivel {p.level} · ⭐ {p.stars}</small>
    </button>)}</div>
    <div className="row center">
      <button className="btn hear" onClick={() => speak('Bienvenido a Mi Aula. ¿Quién va a aprender hoy?', 'es-ES', data.settings)}>🔊 Escuchar</button>
      <button className="btn" onClick={() => { setPid(null); go('adults') }}>👨‍👩‍👧 Adultos</button>
    </div>
  </main>

  if (view.name === 'adults') return <main><button className="btn" onClick={() => go('welcome')}>← Salir</button><Adults data={data} setData={setData}/></main>

  if (view.name === 'activity') {
    const a = allActivities.find(x => x.id === view.id)
    return <Activity key={a.id} activity={a} level={profile.level} settings={data.settings} onDone={record} back={() => go(view.from.name, view.from)} next={() => go(view.from.name, view.from)}/>
  }

  const doneIds = new Set(profile.log.map(l => l.id))
  const doneToday = new Set(profile.log.filter(l => l.date === today()).map(l => l.id))
  const open = (a) => go('activity', { id: a.id, from: view })
  const Row = ({ a, ok }) => <button className="activity" data-activity={a.id} onClick={() => open(a)}><span>{a.subject.icon}</span><span><b>{a.title}</b><small>{a.unit.title}</small></span><span>{ok ? '✅' : '▶️'}</span></button>
  const header = <header>
    <button className="btn" onClick={() => go(view.name === 'home' ? 'welcome' : 'home')}>← {view.name === 'home' ? 'Cambiar' : 'Inicio'}</button>
    <b>{profile.avatar} {profile.name}</b><span className="badge">⭐ {profile.stars}</span>
  </header>

  if (view.name === 'subject') {
    const s = allSubjects.find(x => x.id === view.id)
    return <main>{header}<h2>{s.icon} {s.name}</h2>{s.note && <p className="note">{s.note}</p>}
      {s.units.map(u => <section className="panel" key={u.id} style={{ borderColor: s.color }}><h3>{u.title}</h3><p className="hint">{u.pages}</p>
        {u.activities.map(a => <Row key={a.id} a={{ ...a, subject: s, unit: u }} ok={doneIds.has(a.id)}/>)}
      </section>)}
    </main>
  }
  if (view.name === 'rewards') return <main>{header}<h2>🎁 Mis premios</h2><div className="grid">{REWARDS.map(([n, icon, name]) =>
    <div key={name} className={'card' + (profile.stars >= n ? ' seen' : ' locked')}><span className="icon emoji">{profile.stars >= n ? icon : '🔒'}</span><b>{name}</b><small>{n} estrellas</small></div>)}</div></main>
  if (view.name === 'voices') return <main>{header}<VoiceSettings data={data} setData={setData}/></main>

  const plan = daily(profile, today())
  const completed = plan.filter(a => doneToday.has(a.id)).length
  const progress = Math.round(completed / 3 * 100)
  const subjectProgress = (s) => {
    const ids = s.units.flatMap(u => u.activities.map(a => a.id))
    const finished = ids.filter(id => doneIds.has(id)).length
    return ids.length ? Math.round(finished / ids.length * 100) : 0
  }
  return <main className="adventure-home">
    {header}
    <section className="welcome-banner">
      <div className="guide" aria-hidden="true">🦊</div>
      <div className="welcome-copy">
        <p className="eyebrow">¡TU AVENTURA DE HOY!</p>
        <h1>¡Hola, {profile.name}!</h1>
        <p>Tu explorador te espera. ¿Empezamos?</p>
      </div>
    </section>
    <section className="mission-card">
      <div className="mission-top"><span>🧭 MISIÓN DEL DÍA</span><b>{completed}/3</b></div>
      <h2>Pequeños pasos, grandes descubrimientos</h2>
      <div className="progress-track"><span style={{width: progress + '%'}}/></div>
      <div className="mission-list">{plan.map((a, i) =>
        <button key={a.id} className={'mission-stop' + (doneToday.has(a.id) ? ' mission-done' : '')} onClick={() => open(a)}>
          <span className="mission-number">{doneToday.has(a.id) ? '✓' : ['1','2','3'][i]}</span>
          <span className="mission-info"><b>{a.title}</b><small>{a.subject.name} · {a.unit.title}</small></span>
          <span className="mission-go">{doneToday.has(a.id) ? '⭐' : '▶'}</span>
        </button>)}</div>
      {completed === 3 && <p className="mission-celebrate">🎉 ¡Misión completada! ¡Lo has conseguido!</p>}
    </section>
    <div className="world-heading"><div><p className="eyebrow">ELIGE TU CAMINO</p><h2>Explora tus mundos</h2></div><span>🌈</span></div>
    <div className="world-grid">{subjects.map((s, i) =>
      <button key={s.id} className="world-card" style={{'--world-color': s.color}} onClick={() => go('subject', { id: s.id })}>
        <span className="world-art">{s.icon}</span>
        <span className="world-name">{s.name}</span>
        <span className="world-progress"><span style={{width: subjectProgress(s) + '%'}}/></span>
        <small>{subjectProgress(s)}% explorado</small>
        <span className="world-enter">Entrar →</span>
      </button>)}</div>
    <div className="home-footer">
      <button className="btn" onClick={() => go('subject', { id: vowels.id })}>🔤 Jugar con las vocales</button>
      <button className="btn" onClick={() => go('rewards')}>🏆 Mi colección · {profile.stars} ⭐</button>
      <button className="btn" onClick={() => go('voices')}>🗣 Ajustar voz</button>
    </div>
    <p className="gentle-note">Cada misión es una oportunidad para aprender. ¡A tu ritmo! 💛</p>
  </main>
}
