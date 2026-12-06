import '@fontsource/playfair-display/500-italic.css'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import TitleLogo from '../components/TitleLogo'

/** Un « je t'aime » différent chaque jour (la liste tourne selon le jour de l'année). */
const MSGS = [
  "Je t'aime, tout simplement.",
  "Je t'aime plus qu'hier, moins que demain.",
  "Je t'aime pour ton sourire qui éclaire mes journées.",
  "Je t'aime comme tu es, avec tout ce qui fait toi.",
  "Je t'aime, tu es ma paix.",
  "Je t'aime à chaque battement de mon cœur.",
  "Je t'aime, et je suis fier de toi.",
  "Je t'aime pour ta douceur.",
  "Je t'aime, tu rends tout plus beau.",
  "Je t'aime, merci d'être dans ma vie.",
  "Je t'aime plus que les mots ne peuvent le dire.",
  "Je t'aime, tu es ma personne préférée.",
  "Je t'aime pour ta force tranquille.",
  "Je t'aime, même quand tu doutes de toi.",
  "Je t'aime, ton rire est ma chanson préférée.",
  "Je t'aime, tu es mon chez-moi.",
  "Je t'aime pour ta bonté.",
  "Je t'aime, tu es incroyable.",
  "Je t'aime, avec toi tout est plus léger.",
  "Je t'aime, aujourd'hui et tous les jours.",
  "Je t'aime pour la façon dont tu prends soin des autres.",
  "Je t'aime, tu es ma plus belle histoire.",
  "Je t'aime, reste comme tu es.",
  "Je t'aime pour ta lumière.",
  "Je t'aime, tu mérites tout le bonheur du monde.",
  "Je t'aime, chaque jour à tes côtés est un cadeau.",
  "Je t'aime pour ton courage.",
  "Je t'aime, tu es ma meilleure décision.",
  "Je t'aime, ton bonheur compte plus que tout pour moi.",
  "Je t'aime, ma belle étoile.",
  "Je t'aime, tu es ma joie.",
  "Je t'aime pour tes petites attentions.",
  "Je t'aime, tu es mon calme dans le bruit.",
  "Je t'aime, merci pour ta patience.",
  "Je t'aime, tu es magnifique, dedans comme dehors.",
  "Je t'aime, tu es mon plus beau hasard.",
  "Je t'aime pour la femme que tu deviens.",
  "Je t'aime, tu me fais devenir meilleur.",
  "Je t'aime, ma douce.",
  "Je t'aime, rien n'est plus beau que ton sourire du matin.",
  "Je t'aime, même de loin je pense à toi.",
  "Je t'aime, tu es ma plus belle prière exaucée.",
  "Je t'aime pour ton cœur immense.",
  "Je t'aime, avec toi la vie a bon goût.",
  "Je t'aime, tu es mon rayon de soleil.",
  "Je t'aime, aujourd'hui encore plus.",
  "Je t'aime, tu es précieuse à mes yeux.",
  "Je t'aime pour ta sincérité.",
  "Je t'aime, ma Chaimagnifique.",
  "Je t'aime, tu es ma famille.",
  "Je t'aime, merci d'exister.",
  "Je t'aime pour ton énergie.",
  "Je t'aime, ton câlin est mon endroit préféré.",
  "Je t'aime, tu es mon plus beau projet.",
  "Je t'aime, je suis chanceux de t'avoir.",
  "Je t'aime pour ta beauté intérieure.",
  "Je t'aime, tu es mon toujours.",
  "Je t'aime, que Dieu protège notre amour.",
  "Je t'aime, bonne journée mon cœur.",
]
const dayOfYear = () => { const d = new Date(); return Math.floor((+new Date(d.getFullYear(), d.getMonth(), d.getDate()) - +new Date(d.getFullYear(), 0, 0)) / 86400000) }

export default function MotDoux() {
  const msg = MSGS[(dayOfYear() + new Date().getFullYear() * 7) % MSGS.length]
  const [flap, setFlap] = useState(false)
  const [open, setOpen] = useState(false)
  const tap = () => { if (flap) return; setFlap(true); setTimeout(() => setOpen(true), 750) }
  return (
    <div className="scroll">
      <TitleLogo name="motsdoux" alt="Mots doux" />
      <div className="md-center">
      <AnimatePresence mode="wait">
      {!open ? (
      <motion.button key="env" className={'md-env' + (flap ? ' on' : '')} onClick={tap} aria-label="Ouvrir l'enveloppe" exit={{ scale: .8, opacity: 0, y: 20 }}>
        <span className="md-bk" />
        <span className="md-ltr" />
        <span className="md-front" />
        <span className="md-flap" />
        <span className="md-seal">♥</span>
        {flap && [0, 1, 2, 3, 4, 5].map(i => <span key={i} className="md-ht" style={{ left: `${18 + i * 13}%`, animationDelay: `${.25 + i * .09}s` }}>♥</span>)}
        <span className="md-hint">Touche l'enveloppe</span>
      </motion.button>
      ) : (
      <motion.div key="msg" className="md-bubble" initial={{ y: 24, opacity: 0, scale: .95 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ delay: .1 }}>
        <span className="md-badge">Mot doux du jour</span>
        <p className="md-msg" key={msg}>
          {(() => { let n = 0; return msg.split(' ').map((w, wi) => (
            <span key={wi} className="md-w">{[...w].map((ch, ci) => <span key={ci} className="md-l" style={{ animationDelay: `${.35 + (n++) * .035}s` }}>{ch}</span>)}</span>
          )) })()}
        </p>
        <span className="md-sign">- Mehdi</span>
      </motion.div>
      )}
      </AnimatePresence>
      {open && <motion.span className="md-back" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }}>Reviens demain pour un nouveau mot doux 💌</motion.span>}
      </div>
    </div>
  )
}
