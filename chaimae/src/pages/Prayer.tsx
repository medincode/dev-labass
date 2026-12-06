import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import AnimatedNumber from '../components/AnimatedNumber'
import { Next, Prev } from '../components/Glyph'
import Icon3D from '../components/Icon3D'
import NavIcon from '../components/NavIcons'
import TitleLogo from '../components/TitleLogo'
import { PRAYERS, award, isFull, type PrayerLog } from '../game'
import { NAME, dkey, useLocal } from '../store'

const DOW = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const coach = (left: number) => left === 0 ? `Machallah ${NAME}, tes 5 prières sont faites aujourd'hui.` : left === 5 ? `Bismillah ${NAME}, une prière après l'autre.` : `Continue ${NAME}, encore ${left} !`

export default function Prayer() {
  const [log, setLog] = useLocal<PrayerLog>('prayer-log', {})
  const [cur, setCur] = useState(() => { const d = new Date(); d.setDate(1); return d })
  const today = dkey(), done = log[today] ?? []
  const total = Object.values(log).reduce((n, l) => n + l.length, 0)
  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter(x => x !== id) : [...done, id]
    const p = { ...log }; if (next.length) p[today] = next; else delete p[today]
    setLog(p)
    if (!done.includes(id)) award(`prayer:${today}:${id}`, 3)
    if (next.length === PRAYERS.length) award('prayer-day:' + today, 10)
  }
  const y = cur.getFullYear(), m = cur.getMonth(), offset = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate()
  const prefix = `${y}-${String(m + 1).padStart(2, '0')}`
  const fullDays = Object.keys(log).filter(k => k.startsWith(prefix) && isFull(log, k)).length
  return (
    <div className="scroll">
      <TitleLogo name="priere" alt="Prière" />
      <p className="sub">Tes 5 prières par jour</p>
      <motion.div className="hero glass center" style={{ '--t': 'var(--lav)' } as React.CSSProperties} initial={{ scale: .94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <Icon3D name="prayer" size={104} float />
        <div className="big"><AnimatedNumber value={done.length} />/{PRAYERS.length}</div>
        <div>prières aujourd'hui</div>
        <p className="msg">{coach(PRAYERS.length - done.length)}</p>
      </motion.div>

      <motion.div className="card glass" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .08 }}>
        <div className="row" style={{ marginBottom: 6 }}><h3 style={{ margin: 0 }}>Aujourd'hui</h3><small className="mute">{done.length}/{PRAYERS.length}</small></div>
        <div className="exlist">
          {PRAYERS.map((p, i) => {
            const ok = done.includes(p.id)
            return (
              <motion.button key={p.id} className={'exrow' + (ok ? ' ok' : '')} onClick={() => toggle(p.id)} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .04 }} whileTap={{ scale: .97 }} aria-pressed={ok}>
                <Icon3D name={p.icon} size={44} />
                <span className="t">{p.label} <small className="mute">· {p.sub}</small></span>
                <span className={'chk' + (ok ? ' on' : '')}><AnimatePresence>{ok && <Icon3D name="check" size={26} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} />}</AnimatePresence></span>
              </motion.button>
            )
          })}
        </div>
      </motion.div>

      <div className="row" style={{ gap: 10, marginBottom: 14 }}>
        {[[fullDays, 'jours complets', 'chart'], [total, 'prières', 'prayer']].map(([v, l, ic]) => (
          <motion.div key={l} whileHover={{ y: -4, scale: 1.04 }} className="stat glass"><NavIcon name={ic as string} size={22} /><b>{v}</b><small>{l}</small></motion.div>
        ))}
      </div>

      <div className="card glass">
        <div className="row" style={{ marginBottom: 10 }}>
          <motion.button className="round glass" aria-label="Mois précédent" whileTap={{ scale: .85 }} onClick={() => setCur(new Date(y, m - 1, 1))}><Prev /></motion.button>
          <div className="center"><b style={{ textTransform: 'capitalize' }}>{cur.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</b><br /><small className="mute">{fullDays} jour{fullDays > 1 ? 's' : ''} complet{fullDays > 1 ? 's' : ''}</small></div>
          <motion.button className="round glass" aria-label="Mois suivant" whileTap={{ scale: .85 }} onClick={() => setCur(new Date(y, m + 1, 1))}><Next /></motion.button>
        </div>
        <div className="cal">
          {DOW.map((d, i) => <div className="h" key={i}>{d}</div>)}
          {Array.from({ length: offset }).map((_, i) => <div key={'e' + i} />)}
          {Array.from({ length: n }).map((_, i) => {
            const k = dkey(new Date(y, m, i + 1)), c = log[k]?.length ?? 0
            return (
              <div key={k} className={'day' + (k === today ? ' today' : '') + (c >= PRAYERS.length ? ' checked' : '')}>
                <small>{i + 1}</small>
                {c >= PRAYERS.length ? <Icon3D name="check" size={22} /> : c > 0 ? <span className="mute" style={{ fontSize: 11, paddingTop: 8 }}>{c}/5</span> : null}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
