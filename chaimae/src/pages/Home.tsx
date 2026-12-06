import { motion } from 'framer-motion'
import Icon3D from '../components/Icon3D'
import NavIcon from '../components/NavIcons'
import MoodStrip from '../components/MoodStrip'
import logo from '../assets/brand/logo.webp'
import mascot from '../assets/brand/mascot.webp'
import { useSpin } from '../components/useSpin'
import { QUOTES } from '../data/quotes'
import { useGame, type PrayerLog } from '../game'
import { NAME, acts, dkey, hello, useLocal } from '../store'

export type Route = 'home' | 'prayer' | 'skincare' | 'gratitude' | 'motdoux' | 'fitness' | 'meditation' | 'mood' | 'rewards'
const HUB: { r: Route; label: string; icon: string; c: string; angle: number }[] = [
  { r: 'prayer', label: 'Prière', icon: 'prayer', c: 'var(--lav)', angle: -126 },
  { r: 'fitness', label: 'Sport', icon: 'fitness', c: 'var(--mint)', angle: -54 },
  { r: 'meditation', label: 'Breathing', icon: 'meditation', c: 'var(--peach)', angle: 18 },
  { r: 'skincare', label: 'Skincare', icon: 'skincare', c: 'var(--rose)', angle: 90 },
  { r: 'gratitude', label: 'Gratitude', icon: 'gratitude', c: 'var(--yel)', angle: 162 },
]
const list = { show: { transition: { staggerChildren: .03 } } }
const item = { hidden: { y: 26, opacity: 0, scale: .97 }, show: { y: 0, opacity: 1, scale: 1, transition: { type: 'spring' as const, stiffness: 260, damping: 20 } } }

export default function Home({ go }: { go: (r: Route) => void }) {
  const g = useGame()
  const [plog] = useLocal<PrayerLog>('prayer-log', {})
  const [slog] = useLocal<Record<string, string[]>>('skin-log', {})
  const [glog] = useLocal<Record<string, string[]>>('gratitude-log', {})
  const [blog] = useLocal<Record<string, number[]>>('breath-log', {})
  const lastB = Object.keys(blog).sort().pop()
  const ago = lastB ? Math.round((Date.parse(dkey() + 'T12:00') - Date.parse(lastB + 'T12:00')) / 86400000) : null
  const month = dkey().slice(0, 7)
  const sessions = Object.keys(g.plan).filter(k => k.startsWith(month)).reduce((n, k) => n + acts(g.plan, k).length, 0)
  const stats = [
    { i: 'prayer', v: (plog[dkey()]?.length ?? 0), l: 'Prière', u: '/5' }, { i: 'skincare', v: slog[dkey()]?.length ? '✓' : '—', l: 'Skincare', u: '' }, { i: 'fitness', v: sessions, l: 'Séances', u: '' }, { i: 'meditation', v: ago === null ? '—' : ago === 0 ? 'Auj.' : ago === 1 ? 'Hier' : `${ago}j`, l: 'Breathing', u: '' },
    { i: 'gratitude', v: Object.keys(glog).filter(k => k.startsWith(month)).length, l: 'Gratitude', u: 'j' },
  ]
  // Citation du jour : tirée au hasard mais stable pour la journée (pas modifiable).
  const spin = useSpin(HUB.map(h => h.angle), 138, 160, 7)
  const q = Math.abs([...dkey()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % QUOTES.length
  return (
    <motion.div className="scroll" variants={list} initial="hidden" animate="show">
      <motion.div className="top" variants={item}>
        <div className="brandrow">
          <motion.img src={logo} alt="Chaimagnifique" className="brand" whileHover={{ scale: 1.06, rotate: -2 }} />
        </div>
        <div className="row" style={{ gap: 8 }}>
          <motion.button className="heartbtn glass" aria-label="Mot doux" onClick={() => go('motdoux')} whileHover={{ scale: 1.1 }} whileTap={{ scale: .88 }}>
            <Icon3D name="heart" size={32} float />
          </motion.button>
          <motion.button className="lvl glass" onClick={() => go('rewards')} whileHover={{ scale: 1.06 }} whileTap={{ scale: .94 }}>
            <Icon3D name="star" size={30} />
            <div><b>Niv. {g.level}</b><div className="xpbar"><motion.i initial={{ width: 0 }} animate={{ width: g.pct + '%' }} transition={{ duration: 1, ease: 'easeOut' }} /></div></div>
          </motion.button>
        </div>
      </motion.div>

      <motion.div variants={item} style={{ marginBottom: 14, marginTop: -6 }}>
        <h1 style={{ marginBottom: 0 }}>{hello()} <b>{NAME}</b> !</h1>
      </motion.div>

      <motion.div variants={item}><MoodStrip onMore={() => go('mood')} /></motion.div>

      <motion.div className="hub" variants={item}>
        <span className="glow" /><span className="aura a1" /><span className="aura a2" />
        <span className="float mascot-wrap"><img src={mascot} alt="" className="mascot" draggable={false} /></span>
        <span className="shadow" />
        {HUB.map((h, i) => (
          <span key={h.r} ref={el => { spin.current[i] = el }} className="orbit" onClick={() => go(h.r)}>
            <motion.button className="obtn" aria-label={h.label} title={h.label} whileHover={{ scale: 1.1 }} whileTap={{ scale: .92 }}
              initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14, delay: .25 + i * .1 }}>
              <span className="orb2" style={{ '--t': h.c } as React.CSSProperties}><Icon3D name={h.icon} size={58} /></span>
              <i className="olbl">{h.label}</i>
            </motion.button>
          </span>
        ))}
      </motion.div>

      <motion.figure className="quote2" variants={item}>
        <motion.blockquote initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .6 }} transition={{ duration: .5, ease: 'easeOut', delay: .15 }}>
          <span className="qm">“</span>
          {QUOTES[q].split(' ').map((w, wi) => (
            <span key={wi}><span className="qw">{[...w].map((ch, ci) => <span key={ci} className="ql">{ch}</span>)}</span>{' '}</span>
          ))}
          <span className="qm">”</span>
        </motion.blockquote>
      </motion.figure>

      <motion.div className="qs" variants={item}>
        {stats.map(t => (
          <motion.div key={t.l} className="qs-item glass" whileHover={{ y: -4 }}>
            <NavIcon name={t.i} size={24} /><b>{t.v}{t.u}</b><small>{t.l}</small>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}
