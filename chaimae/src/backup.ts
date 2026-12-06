// Sauvegarde silencieuse des données dans Supabase (table chaimagnifique_*), via fonctions RPC.
const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const TABLE = (import.meta.env.VITE_CHAIMAGNIFIQUE_TABLE as string | undefined) || 'chaimagnifique_a7f3c2d9'
const KEYS = ['prayer-log', 'skin-log', 'gratitude-log', 'fitness-plan', 'awards', 'mood-log']

const syncKey = () => {
  try {
    let k = localStorage.getItem('backup-key')
    if (!k) { k = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, ''); localStorage.setItem('backup-key', k) }
    return k
  } catch { return null }
}

const pending = new Set<string>()
let timer: number | undefined

async function flush() {
  const sync = syncKey()
  if (!URL_ || !KEY || !sync) return
  for (const k of [...pending]) {
    let value: unknown
    try { const s = localStorage.getItem(k); if (s === null) { pending.delete(k); continue } value = JSON.parse(s) } catch { pending.delete(k); continue }
    try {
      const r = await fetch(`${URL_}/rest/v1/rpc/${TABLE}_set`, {
        method: 'POST', keepalive: true,
        headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_sync: sync, p_key: k, p_value: value }),
      })
      if (r.ok) pending.delete(k)
    } catch { /* hors ligne : on réessaie au prochain changement */ }
  }
}

const queue = (k: string) => { pending.add(k); window.clearTimeout(timer); timer = window.setTimeout(flush, 1500) }

export function startBackup() {
  if (!URL_ || !KEY) return
  window.addEventListener('local-write', e => queue((e as CustomEvent<string>).detail))
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && pending.size) flush() })
  KEYS.forEach(k => { try { if (localStorage.getItem(k) !== null) pending.add(k) } catch { /* ignore */ } })
  if (pending.size) timer = window.setTimeout(flush, 3000)
}
