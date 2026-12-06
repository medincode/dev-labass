import { useState } from 'react'
import { motion } from 'framer-motion'
import { Next, Prev } from '../components/Glyph'
import Icon3D from '../components/Icon3D'
import TitleLogo from '../components/TitleLogo'
import { award } from '../game'
import { dkey, useLocal } from '../store'

const DOW = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const HINTS = ['Ce qui m\'a fait sourire aujourd\'hui…', 'Une chose pour laquelle je suis reconnaissante…', 'Un petit moment doux…']
type Log = Record<string, string[]>

export default function Gratitude() {
  const [log, setLog] = useLocal<Log>('gratitude-log', {})
  const [pin, setPin] = useLocal<string>('journal-pin', '')
  const [open, setOpen] = useState(false), [try_, setTry] = useState(''), [err, setErr] = useState(false), [setting, setSetting] = useState(false), [np, setNp] = useState('')
  const [cur, setCur] = useState(() => { const d = new Date(); d.setDate(1); return d })
  const today = dkey(), lines = log[today] ?? ['', '', '']
  const edit = (i: number, v: string) => {
    const next = [...lines]; next[i] = v
    const p = { ...log }; if (next.some(x => x.trim())) p[today] = next; else delete p[today]
    setLog(p)
    if (v.trim()) award('gratitude:' + today, 8)
  }
  if (pin && !open) return (
    <div className="scroll">
      <TitleLogo name="gratitude" alt="Gratitude" />
      <div className="card glass pin">
        <Icon3D name="gratitude" size={80} float />
        <b>Ton journal est privé</b>
        <input className="gr-in" type="password" inputMode="numeric" maxLength={4} placeholder="••••" value={try_} onChange={e => { const v = e.target.value.replace(/\D/g, ''); setTry(v); setErr(false); if (v.length === 4) { v === pin ? setOpen(true) : (setErr(true), setTry('')) } }} />
        {err && <small style={{ color: '#e5607a' }}>Code incorrect</small>}
      </div>
    </div>
  )
  const y = cur.getFullYear(), m = cur.getMonth(), offset = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate()
  const prefix = `${y}-${String(m + 1).padStart(2, '0')}`
  const days = Object.keys(log).filter(k => k.startsWith(prefix)).length
  return (
    <div className="scroll">
      <TitleLogo name="gratitude" alt="Gratitude" />
      <p className="sub">Trois lignes par jour</p>
      <div className="card glass">
        {HINTS.map((h, i) => <input key={i} className="gr-in" placeholder={h} value={lines[i] ?? ''} maxLength={140} onChange={e => edit(i, e.target.value)} />)}
        <div className="row">
          <small className="mute">{pin ? 'Journal protégé par un code' : 'Pas de code défini'}</small>
          <button className="pill ghost" onClick={() => setSetting(s => !s)}>{pin ? 'Changer le code' : 'Définir un code'}</button>
        </div>
        {setting && (
          <div className="row" style={{ marginTop: 10, gap: 8 }}>
            <input className="gr-in" style={{ margin: 0 }} type="password" inputMode="numeric" maxLength={4} placeholder="4 chiffres" value={np} onChange={e => setNp(e.target.value.replace(/\D/g, ''))} />
            <button className="pill" onClick={() => { if (np.length === 4) { setPin(np); setNp(''); setSetting(false) } }}>OK</button>
            {pin && <button className="pill ghost" onClick={() => { setPin(''); setSetting(false) }}>Retirer</button>}
          </div>
        )}
      </div>
      <div className="card glass">
        <div className="row" style={{ marginBottom: 10 }}>
          <motion.button className="round glass" aria-label="Mois précédent" whileTap={{ scale: .85 }} onClick={() => setCur(new Date(y, m - 1, 1))}><Prev /></motion.button>
          <div className="center"><b style={{ textTransform: 'capitalize' }}>{cur.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</b><br /><small className="mute">{days} jour{days > 1 ? 's' : ''} écrit{days > 1 ? 's' : ''}</small></div>
          <motion.button className="round glass" aria-label="Mois suivant" whileTap={{ scale: .85 }} onClick={() => setCur(new Date(y, m + 1, 1))}><Next /></motion.button>
        </div>
        <div className="cal">
          {DOW.map((d, i) => <div className="h" key={i}>{d}</div>)}
          {Array.from({ length: offset }).map((_, i) => <div key={'e' + i} />)}
          {Array.from({ length: n }).map((_, i) => {
            const k = dkey(new Date(y, m, i + 1)), done = !!log[k]
            return <div key={k} className={'day' + (k === today ? ' today' : '') + (done ? ' checked' : '')}><small>{i + 1}</small>{done && <Icon3D name="check" size={22} />}</div>
          })}
        </div>
      </div>
    </div>
  )
}
