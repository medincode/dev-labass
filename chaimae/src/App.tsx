import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Suspense, lazy, useEffect, useState } from 'react'
import { Back } from './components/Glyph'
import Home, { type Route } from './pages/Home'
import Prayer from './pages/Prayer'
import Skincare from './pages/Skincare'
import Gratitude from './pages/Gratitude'
import MotDoux from './pages/MotDoux'
const Fitness = lazy(() => import('./pages/Fitness'))
const Meditation = lazy(() => import('./pages/Meditation'))
const Mood = lazy(() => import('./pages/Mood'))
const Rewards = lazy(() => import('./pages/Rewards'))
import NavIcon from './components/NavIcons'
import Toast from './components/Toast'


const NAV: { r: Route; l: string; i: string }[] = [{ r: 'home', l: 'Accueil', i: 'home' }, { r: 'mood', l: 'Mood', i: 'mood' }, { r: 'prayer', l: 'Prière', i: 'prayer' }, { r: 'skincare', l: 'Skincare', i: 'skincare' }, { r: 'gratitude', l: 'Gratitude', i: 'gratitude' }, { r: 'motdoux', l: 'Mots doux', i: 'motdoux' }, { r: 'fitness', l: 'Get fit', i: 'fitness' }, { r: 'meditation', l: 'Breath good', i: 'meditation' }]

const ROUTES: Route[] = ['home', 'prayer', 'skincare', 'gratitude', 'motdoux', 'fitness', 'meditation', 'mood', 'rewards']
const fromHash = (): Route => { const h = location.hash.replace(/^#\/?/, '') as Route; return ROUTES.includes(h) ? h : 'home' }

export default function App() {
  // La page courante vit dans l'URL (#/fitness) : elle survit au refresh et le bouton retour fonctionne.
  const [r, setRoute] = useState<Route>(fromHash)
  const setR = (n: Route) => { if (n !== r) location.hash = '/' + n }
  const goBack = () => { location.hash = '/home' }  // le retour ramène toujours à l'accueil
  useEffect(() => { const on = () => setRoute(fromHash()); window.addEventListener('hashchange', on); return () => window.removeEventListener('hashchange', on) }, [])
  useEffect(() => { const h = document.documentElement; h.dataset.theme = 'light'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#f5f1f8') }, [])
  useEffect(() => { document.title = 'Chaimagnifique v' + __APP_VERSION__ }, [])
  const page = {
    home: <Home go={setR} />,
    prayer: <Prayer />,
    skincare: <Skincare />,
    gratitude: <Gratitude />,
    motdoux: <MotDoux />,
    fitness: <Fitness />,
    meditation: <Meditation />,
    mood: <Mood />,
    rewards: <Rewards />,
  }[r]
  const tab: Route = r === 'rewards' ? 'home' : r
  return (
    <MotionConfig reducedMotion="user">
    <div className="app" data-home={r === 'home' ? '' : undefined}>
      <div className="blobs" aria-hidden><i /><i /><i /><i /></div>
      <Toast />
      <AnimatePresence>
        {r !== 'home' && (
          <motion.button key="back" className="backbtn glass" aria-label="Retour" onClick={goBack}
            initial={{ opacity: 0, x: -16, scale: .8 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: -16, scale: .8 }}
            whileHover={{ x: -3, scale: 1.06 }} whileTap={{ scale: .88 }}><Back /></motion.button>
        )}
      </AnimatePresence>
      <motion.div key={r} style={{ height: '100%' }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .16, ease: 'easeOut' }}>
        <Suspense fallback={null}>{page}</Suspense>
      </motion.div>
      <motion.nav className="nav glass" initial={{ y: 100 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 18, delay: .25 }}>
        {NAV.map(n => (
          <motion.button key={n.r} className={tab === n.r ? 'on' : ''} onClick={() => setR(n.r)} whileHover={{ y: -3 }} whileTap={{ scale: .85 }} aria-label={n.l} title={n.l}>
            {tab === n.r && <motion.i layoutId="pill" className="pill-bg" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
            <NavIcon name={n.r} size={20} />
          </motion.button>
        ))}
      </motion.nav>
    </div>
    </MotionConfig>
  )
}