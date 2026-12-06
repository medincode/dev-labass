import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Portal from '../components/Portal'
import { Next, Prev } from '../components/Glyph'
import Icon3D from '../components/Icon3D'
import TitleLogo from '../components/TitleLogo'
import { award } from '../game'
import { dkey, useLocal } from '../store'

const DOW = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const ICONS = ['mood-happy', 'heart', 'star']
const HINTS = ['Ce qui m\'a fait sourire…', 'Ma gratitude du jour…', 'Un moment doux…']
type Log = Record<string, string[]>

export default function Gratitude() {
  const [log, setLog] = useLocal<Log>('gratitude-log', {})
  const [cur, setCur] = useState(() => { const d = new Date(); d.setDate(1); return d })
  const [editing, setEditing] = useState<number | null>(null), [draft, setDraft] = useState('')
  const today = dkey(), lines = log[today] ?? ['', '', '']
  const edit = (i: number, v: string) => {
    const next = [...lines]; next[i] = v
    const p = { ...log }; if (next.some(x => x.trim())) p[today] = next; else delete p[today]
    setLog(p)
    if (v.trim()) award('gratitude:' + today, 8)
  }
  const y = cur.getFullYear(), m = cur.getMonth(), offset = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate()
  const prefix = `${y}-${String(m + 1).padStart(2, '0')}`
  const days = Object.keys(log).filter(k => k.startsWith(prefix)).length
  return (
    <div className="scroll">
      <TitleLogo name="gratitude" alt="Gratitude" />
      <p className="sub">Trois lignes par jour</p>
      <div className="card glass">
        {HINTS.map((h, i) => {
          const v = (lines[i] ?? '').trim()
          return (
            <motion.button key={i} className={'gr-btn' + (v ? ' ok' : '')} whileTap={{ scale: .97 }} onClick={() => { setDraft(lines[i] ?? ''); setEditing(i) }}>
              <Icon3D name={ICONS[i]} size={36} />
              <span className="gr-t">{v || h}</span>
              {v && <Icon3D name="check" size={24} />}
            </motion.button>
          )
        })}
      </div>
      <AnimatePresence>
        {editing !== null && (
          <Portal>
            <motion.div className="sheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditing(null)}>
              <motion.div initial={{ y: 400 }} animate={{ y: 0 }} exit={{ y: 400 }} transition={{ type: 'spring', damping: 24, stiffness: 260 }} onClick={e => e.stopPropagation()}>
                <b className="sheet-title" style={{ textTransform: 'none' }}>{HINTS[editing]}</b>
                <textarea className="gr-area" autoFocus rows={6} maxLength={400} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Écris ici…" />
                <div className="actions" style={{ marginTop: 14 }}>
                  <motion.button className="pill ghost" whileTap={{ scale: .92 }} onClick={() => setEditing(null)}>Annuler</motion.button>
                  <motion.button className="pill" whileTap={{ scale: .92 }} onClick={() => { edit(editing, draft); setEditing(null) }}>Valider</motion.button>
                </div>
              </motion.div>
            </motion.div>
          </Portal>
        )}
      </AnimatePresence>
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
