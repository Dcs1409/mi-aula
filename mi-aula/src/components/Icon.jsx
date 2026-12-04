import React from 'react'
const art = {
  desk: <><rect x="6" y="30" width="88" height="12" rx="3" fill="#b9824f"/><path d="M14 42v44M86 42v44" stroke="#8a5a32" strokeWidth="8"/><rect x="56" y="42" width="26" height="20" fill="#d9a470"/></>,
  rubber: <g transform="rotate(-20 50 50)"><rect x="14" y="34" width="72" height="32" rx="7" fill="#f28ca6"/><rect x="55" y="34" width="31" height="32" rx="7" fill="#6fa8e8"/></g>,
  short: <><circle cx="50" cy="55" r="11" fill="#f2b98a"/><rect x="39" y="66" width="22" height="26" rx="8" fill="#6fbf9a"/></>,
  tall: <><circle cx="50" cy="18" r="11" fill="#f2b98a"/><rect x="39" y="30" width="22" height="62" rx="9" fill="#8f86e0"/></>,
  pool: <><rect x="6" y="26" width="88" height="54" rx="14" fill="#6cc9ee"/><path d="M16 48q8-8 17 0t17 0 17 0 17 0M16 64q8-8 17 0t17 0 17 0 17 0" stroke="#fff" strokeWidth="4" fill="none"/></>,
  stem: <><path d="M50 92V14" stroke="#3e9b4f" strokeWidth="11"/><circle cx="50" cy="13" r="9" fill="#f5a3c0"/><path d="M15 50h22m0 0-8-8m8 8-8 8" stroke="#e0662f" strokeWidth="5" fill="none"/></>,
  soil: <><path d="M5 62q45-22 90 0v28H5z" fill="#8b5a3c"/><circle cx="30" cy="72" r="4" fill="#5e3a25"/><circle cx="66" cy="78" r="5" fill="#5e3a25"/><path d="M50 52V30q14-12 20 0-8 12-20 4" fill="#5cb85c" stroke="#3e9b4f" strokeWidth="3"/></>,
  igloo: <><path d="M8 84a42 46 0 0 1 84 0z" fill="#dff3ff" stroke="#79b8d8" strokeWidth="3"/><path d="M38 84v-14a12 12 0 0 1 24 0v14z" fill="#5d8fb3"/><path d="M18 60h64M30 46h40" stroke="#79b8d8" strokeWidth="3"/></>
}
const pos = { in: [50, 62], on: [50, 26], under: [50, 86] }
export default function Icon({ icon }) {
  if (icon.startsWith('kid:')) {
    const [, hair, eyes, len] = icon.split(':')
    const h = { blonde: '#f4cf52', black: '#2b2628', red: '#d2542c', brown: '#7a4a2a' }[hair]
    return <svg className="icon big" viewBox="0 0 100 100" role="img" aria-label="cara de un niño o una niña">
      {len === 'long' && <path d="M18 46C18 0 82 0 82 46V92H18z" fill={h}/>}
      <circle cx="50" cy="52" r="29" fill="#f6c9a0"/>
      <path d="M21 50C18 8 82 8 79 50 68 30 40 40 33 30 30 40 25 42 21 50z" fill={h}/>
      {[39, 61].map(x => <g key={x}><circle cx={x} cy="53" r="6" fill="#fff"/><circle cx={x} cy="53" r="4.2" fill={{ blue: '#2f7fe0', brown: '#6b3d1e', green: '#2f9e55' }[eyes]}/></g>)}
      <path d="M40 67q10 8 20 0" stroke="#8a4a3a" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </svg>
  }
  if (icon.startsWith('svg:')) return <svg className="icon" viewBox="0 0 100 100" aria-hidden="true">{art[icon.slice(4)]}</svg>
  if (icon.startsWith('color:')) return <span className="swatch" style={{ background: icon.slice(6) }} aria-hidden="true"/>
  if (icon.startsWith('num:')) return <span className="num" aria-hidden="true">{icon.slice(4)}</span>
  if (icon.startsWith('pos:')) {
    const p = icon.slice(4), [x, y] = pos[p]
    return <svg className="icon big" viewBox="0 0 100 100" role="img" aria-label="dibujo de una pelota y una caja o mesa">
      {p === 'in' ? <><path d="M22 40v38h56V40" fill="#f3d3a4" stroke="#a8743f" strokeWidth="4"/><circle cx={x} cy={y} r="11" fill="#e8533f"/></>
        : <><path d="M12 40h76M20 40v54M80 40v54" stroke="#a8743f" strokeWidth="6" fill="none"/><circle cx={x} cy={y} r="11" fill="#e8533f"/></>}
    </svg>
  }
  return <span className="icon emoji" aria-hidden="true">{icon}</span>
}
