import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { keepAwake } from '../keepAwake'

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const I = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const Play = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
const Pause = () => <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.5" height="14" rx="1.6" /><rect x="13.5" y="5" width="4.5" height="14" rx="1.6" /></svg>
const Vol = ({ off }: { off: boolean }) => <svg width="20" height="20" viewBox="0 0 24 24" {...I}><path d="M4 9.5v5h4l5 4v-13l-5 4z" />{off ? <path d="M17 9l4 6M21 9l-4 6" /> : <path d="M16.5 8.5a5 5 0 0 1 0 7" />}</svg>
const Skip = ({ back }: { back: boolean }) => <svg width="30" height="30" viewBox="0 0 24 24" {...I}><path d={back ? 'M4.5 12a7.5 7.5 0 1 0 2.6-5.7M4.5 4v4.5H9' : 'M19.5 12a7.5 7.5 0 1 1-2.6-5.7M19.5 4v4.5H15'} /><text x="12" y="15.2" textAnchor="middle" fontSize="7.5" fontWeight="700" stroke="none" fill="currentColor">15</text></svg>

/** Lecteur vidéo maison : overlay play, barre de progression, ±15 s. Écran maintenu allumé pendant la lecture. */
export default function VideoPlayer({ src, onEnded, onStart }: { src: string; onEnded?: () => void; onStart?: () => void }) {
  const v = useRef<HTMLVideoElement>(null), box = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false), [t, setT] = useState(0), [dur, setDur] = useState(0)
  const [ui, setUi] = useState(true), [muted, setMuted] = useState(false)
  const hide = useRef<number>(0)
  const wake = () => { setUi(true); clearTimeout(hide.current); hide.current = window.setTimeout(() => v.current && !v.current.paused && setUi(false), 2500) }
  useEffect(() => () => { clearTimeout(hide.current); document.documentElement.classList.remove('video-on'); keepAwake(false) }, [])
  // Le wake lock web saute quand l'onglet passe en arrière-plan : on le reprend au retour si ça joue.
  useEffect(() => { const on = () => { if (!document.hidden && v.current && !v.current.paused) keepAwake(true) }; document.addEventListener('visibilitychange', on); return () => document.removeEventListener('visibilitychange', on) }, [])
  const skip = (d: number) => { const e = v.current!; e.currentTime = Math.min(dur || e.duration || 0, Math.max(0, e.currentTime + d)); setT(e.currentTime); wake() }
  const toggle = () => { const e = v.current!; e.paused ? e.play() : e.pause(); wake() }
  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect(); const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    v.current!.currentTime = x * dur; setT(x * dur); wake()
  }
  return (
    <>
    <div ref={box} className="vp" onPointerMove={wake}>
      <video ref={v} src={src} preload="metadata" playsInline onClick={toggle}
        onPlay={() => { document.documentElement.classList.add('video-on'); setPlaying(true); wake(); keepAwake(true); onStart?.() }} onPause={() => { document.documentElement.classList.remove('video-on'); setPlaying(false); setUi(true); keepAwake(false) }}
        onTimeUpdate={e => setT(e.currentTarget.currentTime)} onLoadedMetadata={e => setDur(e.currentTarget.duration)}
        onEnded={() => { document.documentElement.classList.remove('video-on'); setPlaying(false); keepAwake(false); onEnded?.() }} />
      <AnimatePresence>
        {!playing && (
          <motion.button className="vp-big glass" aria-label="Lecture" onClick={toggle} initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.4, opacity: 0 }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: .9 }}><Play /></motion.button>
        )}
      </AnimatePresence>
      <motion.div className="vp-skips" animate={{ opacity: ui ? 1 : 0 }} style={{ pointerEvents: ui ? 'auto' : 'none' }}>
        <button onClick={() => skip(-15)} aria-label="Reculer de 15 secondes"><Skip back /></button>
        <button onClick={() => skip(15)} aria-label="Avancer de 15 secondes"><Skip back={false} /></button>
      </motion.div>
      <motion.div className="vp-bar glass" animate={{ opacity: ui ? 1 : 0, y: ui ? 0 : 10 }} transition={{ duration: .25 }}>
        <button onClick={toggle} aria-label={playing ? 'Pause' : 'Lecture'}>{playing ? <Pause /> : <Play />}</button>
        <small>{fmt(t)}</small>
        <div className="vp-track" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); seek(e) }} onPointerMove={e => e.buttons && seek(e)}>
          <i style={{ width: dur ? (t / dur) * 100 + '%' : 0 }}><b /></i>
        </div>
        <small>{fmt(dur)}</small>
        <button onClick={() => { const e = v.current!; e.muted = !e.muted; setMuted(e.muted); wake() }} aria-label={muted ? 'Activer le son' : 'Couper le son'}><Vol off={muted} /></button>
      </motion.div>
    </div>
    </>
  )
}