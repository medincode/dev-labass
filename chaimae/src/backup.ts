// Sauvegarde + chargement des données dans Supabase (table chaimagnifique_*), via fonctions RPC.
// Une seule personne utilise l'app : clé de synchro fixe, donc les mêmes données sur n'importe quel téléphone.
import { writeLocal } from './store'

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const TABLE = (import.meta.env.VITE_CHAIMAGNIFIQUE_TABLE as string | undefined) || 'chaimagnifique_a7f3c2d9'
const SYNC = (import.meta.env.VITE_CHAIMAGNIFIQUE_SYNC as string | undefined) || 'chaimae-5e616c6c970cf74337a1b24726bbedce'
const KEYS = ['prayer-log', 'skin-log', 'gratitude-log', 'fitness-plan', 'awards', 'mood-log']

const headers = () => ({ apikey: KEY!, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' })
const rpc = (fn: string, body: unknown) => fetch(`${URL_}/rest/v1/rpc/${TABLE}_${fn}`, { method: 'POST', keepalive: true, headers: headers(), body: JSON.stringify(body) })

const getTs = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem('backup-ts') || '{}') } catch { return {} } }
const setTs = (k: string, ms: number) => { try { const t = getTs(); t[k] = ms; localStorage.setItem('backup-ts', JSON.stringify(t)) } catch { /* ignore */ } }

const pending = new Set<string>()
let timer: number | undefined

async function flush() {
  for (const k of [...pending]) {
    let value: unknown
    try { const s = localStorage.getItem(k); if (s === null) { pending.delete(k); continue } value = JSON.parse(s) } catch { pending.delete(k); continue }
    try { const r = await rpc('set', { p_sync: SYNC, p_key: k, p_value: value }); if (r.ok) pending.delete(k) } catch { /* hors ligne : réessai au prochain changement */ }
  }
}
const queue = (k: string) => { pending.add(k); window.clearTimeout(timer); timer = window.setTimeout(flush, 1500) }

async function load() {
  const r = await rpc('get', { p_sync: SYNC })
  if (!r.ok) return
  const rows = (await r.json()) as { data_key: string; value: unknown; updated_at: string }[]
  const ts = getTs()
  const remote = new Set<string>()
  for (const row of rows) {
    if (!KEYS.includes(row.data_key)) continue
    remote.add(row.data_key)
    const ms = Date.parse(row.updated_at)
    const hasLocal = localStorage.getItem(row.data_key) !== null
    if (!hasLocal || ms > (ts[row.data_key] || 0)) { writeLocal(row.data_key, row.value, true); setTs(row.data_key, ms) }
    else if ((ts[row.data_key] || 0) > ms) pending.add(row.data_key)
  }
  // données locales absentes du serveur : on les envoie
  KEYS.forEach(k => { try { if (!remote.has(k) && localStorage.getItem(k) !== null) pending.add(k) } catch { /* ignore */ } })
  if (pending.size) flush()
}

export function startBackup() {
  if (!URL_ || !KEY) return
  window.addEventListener('local-write', e => { const k = (e as CustomEvent<string>).detail; if (KEYS.includes(k)) { setTs(k, Date.now()); queue(k) } })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && pending.size) flush() })
  load().catch(() => { /* hors ligne */ })
}
