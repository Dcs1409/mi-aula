import React, { useEffect, useMemo, useState } from 'react'
import { allSubjects, allActivities } from '../data/library.js'
import { speak, stop, voicesFor, supported } from '../speech.js'
import { initial } from '../storage.js'

const LANGS = [['es-ES', 'Español de España', 'Hola, vamos a aprender.'], ['en-GB', 'Inglés británico', 'Hello, let us learn.'], ['en-US', 'Inglés americano', 'Hello, let us learn.']]

export function VoiceSettings({ data, setData }) {
  const [, tick] = useState(0)
  useEffect(() => {
    if (!supported) return
    const h = () => tick(x => x + 1)
    window.speechSynthesis.addEventListener?.('voiceschanged', h)
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', h)
  }, [])
  const set = (patch) => setData(d => ({ ...d, settings: { ...d.settings, ...patch } }))
  const s = data.settings
  return <section className="panel">
    <h2>Voces</h2>
    {!supported && <p>Este navegador no permite usar voces.</p>}
    <label>Acento para el inglés
      <select value={s.english} onChange={e => set({ english: e.target.value })}><option value="en-GB">Británico</option><option value="en-US">Americano</option></select>
    </label>
    {LANGS.map(([lang, name, sample]) => <label key={lang}>{name}
      <span className="row">
        <select value={s.voices[lang] || ''} onChange={e => set({ voices: { ...s.voices, [lang]: e.target.value } })}>
          <option value="">Voz automática</option>{voicesFor(lang).map(v => <option key={v.name} value={v.name}>{v.name}</option>)}
        </select>
        <button className="btn hear" onClick={() => speak(sample, lang, s)}>🔊 Probar</button>
      </span>
      {voicesFor(lang).length === 0 && <small>No se detecta una voz instalada para este idioma.</small>}
    </label>)}
    <label>Velocidad: {s.rate}
      <input type="range" min="0.5" max="1.2" step="0.05" value={s.rate} onChange={e => set({ rate: +e.target.value })}/>
    </label>
    <button className="btn" onClick={stop}>⏹ Detener audio</button>
  </section>
}

// Confirmación en dos toques (sin ventanas del navegador)
function Danger({ label, onYes }) {
  const [ask, setAsk] = useState(false)
  return ask ? <span className="row"><button className="btn primary" onClick={() => { setAsk(false); onYes() }}>Sí, {label.toLowerCase()}</button><button className="btn" onClick={() => setAsk(false)}>Cancelar</button></span>
    : <button className="btn" onClick={() => setAsk(true)}>{label}</button>
}

export default function Adults({ data, setData }) {
  const [a, b] = useMemo(() => [4 + Math.floor(Math.random() * 6), 4 + Math.floor(Math.random() * 6)], [])
  const [value, setValue] = useState(''), [open, setOpen] = useState(false)
  if (!open) return <form className="panel" onSubmit={e => { e.preventDefault(); if (+value === a * b) setOpen(true); else setValue('') }}>
    <h2>Zona de adultos</h2>
    <label>¿Cuánto es {a} × {b}?<input inputMode="numeric" value={value} onChange={e => setValue(e.target.value)} data-gate={a * b}/></label>
    <button className="btn primary">Entrar</button>
  </form>
  const beginRealTracking = () => setData(d => ({ ...d, trackingMode: 'real', profiles: d.profiles.map(p => ({ ...p, stars: 0, log: [] })) }))
  const edit = (id, patch) => setData(d => ({ ...d, profiles: d.profiles.map(p => p.id === id ? { ...p, ...patch } : p) }))
  return <>
    <section className="panel tracking-status">
      <h2>Seguimiento del aprendizaje</h2>
      <p>{data.trackingMode === 'real' ? '🟢 Seguimiento real activado' : '🧪 Modo de pruebas: las puntuaciones actuales son provisionales.'}</p>
      {data.trackingMode !== 'real' && <><p>Cuando todo esté listo, esta acción conservará los nombres y niveles de los niños y reiniciará únicamente estrellas e historial de pruebas.</p><Danger label="Iniciar seguimiento real y limpiar pruebas" onYes={beginRealTracking}/></>}
    </section>
    {data.profiles.map(p => <section className="panel" key={p.id}>
      <h2>{p.avatar} {p.name || 'Sin nombre'}</h2>
      <label>Nombre<input value={p.name} maxLength={16} onChange={e => edit(p.id, { name: e.target.value })}/></label>
      <label>Nivel<select value={p.level} onChange={e => edit(p.id, { level: +e.target.value })}><option value={1}>Nivel 1 · 5 años (menos opciones)</option><option value={2}>Nivel 2 · 6 años (más reto)</option></select></label>
      <p><b>⭐ {p.stars}</b> estrellas · {p.log.length} actividades terminadas · {Math.round(p.log.reduce((t, x) => t + x.seconds, 0) / 60)} min</p>
      <table><thead><tr><th>Asignatura</th><th>Hechas</th><th>Intentos</th><th>Fallos</th></tr></thead><tbody>
        {allSubjects.map(s => {
          const total = allActivities.filter(x => x.subject.id === s.id)
          const log = p.log.filter(l => total.some(x => x.id === l.id))
          return <tr key={s.id}><td>{s.name}</td><td>{new Set(log.map(l => l.id)).size}/{total.length}</td><td>{log.length}</td><td>{log.reduce((t, l) => t + l.mistakes, 0)}</td></tr>
        })}
      </tbody></table>
      <h3>Últimas actividades</h3>
      {p.log.length === 0 ? <p>Todavía no hay actividades.</p> : <ul>{p.log.slice(-6).reverse().map((l, k) => {
        const x = allActivities.find(y => y.id === l.id)
        return <li key={k}>{l.date} · {x ? `${x.subject.name}: ${x.title}` : l.id} · {'⭐'.repeat(l.stars)} · {l.mistakes} fallos</li>
      })}</ul>}
      <Danger label="Borrar progreso" onYes={() => edit(p.id, { stars: 0, log: [] })}/>
    </section>)}
    <VoiceSettings data={data} setData={setData}/>
    <Danger label="Restablecer todo" onYes={() => setData(initial())}/>
  </>
}
