import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Next, Prev } from '../components/Glyph'
import Icon3D from '../components/Icon3D'
import TitleLogo from '../components/TitleLogo'
import { award } from '../game'
import { dkey, useLocal } from '../store'

const DOW = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
type Log = Record<string, string[]>

export default function Skincare() {
  const [log, setLog] = useLocal<Log>('skin-log', {})
  const [cur, setCur] = useState(() => { const d = new Date(); d.setDate(1); return d })
  const today = dkey(), ok = (log[today]?.length ?? 0) > 0
  const toggle = () => {
    const p = { ...log }
    if (ok) delete p[today]; else { p[today] = ['done']; award('skin-day:' + today, 10) }
    setLog(p)
  }
  const y = cur.getFullYear(), m = cur.getMonth(), offset = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate()
  const prefix = `${y}-${String(m + 1).padStart(2, '0')}`
  const days = Object.keys(log).filter(k => k.startsWith(prefix) && log[k].length > 0).length
  return (
    <div className="scroll">
      <TitleLogo name="skincare" alt="Skincare" />
      <motion.div className="card glass" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <motion.button className={'prcard sk1' + (ok ? ' ok' : '')} onClick={toggle} whileTap={{ scale: .97 }} aria-pressed={ok}>
          <Icon3D name="skincare" size={96} float />
          <span className="t">Tu as fait plaisir à ton visage aujourd'hui ?</span>
          <span className={'chk big' + (ok ? ' on' : '')}><AnimatePresence>{ok && <Icon3D name="check" size={30} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} />}</AnimatePresence></span>
        </motion.button>
      </motion.div>
      <div className="card glass">
        <div className="row" style={{ marginBottom: 10 }}>
          <motion.button className="round glass" aria-label="Mois précédent" whileTap={{ scale: .85 }} onClick={() => setCur(new Date(y, m - 1, 1))}><Prev /></motion.button>
          <div className="center"><b style={{ textTransform: 'capitalize' }}>{cur.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</b><br /><small className="mute">{days} jour{days > 1 ? 's' : ''} de skincare</small></div>
          <motion.button className="round glass" aria-label="Mois suivant" whileTap={{ scale: .85 }} onClick={() => setCur(new Date(y, m + 1, 1))}><Next /></motion.button>
        </div>
        <div className="cal">
          {DOW.map((d, i) => <div className="h" key={i}>{d}</div>)}
          {Array.from({ length: offset }).map((_, i) => <div key={'e' + i} />)}
          {Array.from({ length: n }).map((_, i) => {
            const k = dkey(new Date(y, m, i + 1)), done = (log[k]?.length ?? 0) > 0
            return (
              <div key={k} className={'day' + (k === today ? ' today' : '') + (done ? ' checked' : '')}>
                <small>{i + 1}</small>
                {done && <Icon3D name="check" size={22} />}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
