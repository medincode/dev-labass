import { motion } from 'framer-motion'

const urls = import.meta.glob('../assets/brand/title-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
/** Logo de section (wordmark 3D généré par imagegen). */
export default function TitleLogo({ name, alt }: { name: string; alt: string }) {
  const src = urls[`../assets/brand/title-${name}.webp`]
  if (!src) return <h1><b>{alt}</b></h1>
  return (
    <span className="tl">
      <motion.img src={src} alt={alt} className="title-logo" draggable={false}
        initial={{ scale: .8, opacity: 0, rotate: -3 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }} />
      <i className="tw s1" aria-hidden /><i className="tw s2" aria-hidden /><i className="tw s3" aria-hidden /><i className="tw s4" aria-hidden />
    </span>
  )
}
