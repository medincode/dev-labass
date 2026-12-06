import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import Portal from './Portal'

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const standalone = () => (navigator as unknown as { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches
const seen = () => { try { return sessionStorage.getItem('install-later') === '1' } catch { return false } }

export default function InstallPrompt() {
  const [open, setOpen] = useState(() => isIOS() && !standalone() && !seen())
  const close = () => { try { sessionStorage.setItem('install-later', '1') } catch { /* ignore */ } setOpen(false) }
  return (
    <AnimatePresence>
      {open && (
        <Portal>
          <motion.div className="sheet ip" style={{ alignItems: 'center', padding: 18, zIndex: 1000 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div style={{ borderRadius: 30 }} initial={{ y: 40, scale: .95 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', damping: 22, stiffness: 240 }}>
              <b className="sheet-title" style={{ textTransform: 'none', textAlign: 'center', fontSize: 22 }}>Installe Chaimagnifique 💖</b>
              <p className="ip-sub">Pour l'avoir comme une vraie app sur ton écran d'accueil :</p>
              <ol className="ip-steps">
                <li><span>1</span><em>Appuie sur le bouton <b>Partager</b> <i className="ip-share">⎙</i> en bas de Safari</em></li>
                <li><span>2</span><em>Choisis <b>« Sur l'écran d'accueil »</b></em></li>
                <li><span>3</span><em>Appuie sur <b>Ajouter</b></em></li>
              </ol>
              <div className="actions" style={{ marginTop: 16, justifyContent: 'center' }}>
                <motion.button className="pill" whileTap={{ scale: .92 }} onClick={close}>Compris</motion.button>
              </div>
            </motion.div>
          </motion.div>
        </Portal>
      )}
    </AnimatePresence>
  )
}
