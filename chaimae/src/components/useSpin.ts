import { useEffect, useRef } from 'react'

/**
 * Icônes qui tournent lentement autour du centre (aucun re-render React : les transforms sont écrites dans le DOM).
 * 30 images/s suffisent pour une rotation si lente. `dps` = degrés par seconde.
 */
export function useSpin(base: number[], rx: number, ry: number, dps = 7) {
  const els = useRef<(HTMLElement | null)[]>([])
  useEffect(() => {
    let raf = 0, theta = 0, last = performance.now(), skip = false
    const paint = () => base.forEach((b, i) => {
      const el = els.current[i]; if (!el) return
      const a = (b + theta) * Math.PI / 180
      el.style.transform = `translate3d(${Math.cos(a) * rx}px,${Math.sin(a) * ry}px,0)`
    })
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if ((skip = !skip)) return
      theta += dps * Math.min(.1, (t - last) / 1000); last = t
      paint()
    }
    paint(); raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return els
}
