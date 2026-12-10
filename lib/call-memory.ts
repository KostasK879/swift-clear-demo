/**
 * Remembers which calls already produced an owner text, so the booking
 * webhook and the end-of-call report don't both text the owner.
 * Process-local, same as the demo booking store.
 */

const TTL_MS = 30 * 60 * 1000

const g = globalThis as unknown as { __swiftNotifiedCalls?: Map<string, number> }

function store(): Map<string, number> {
  if (!g.__swiftNotifiedCalls) g.__swiftNotifiedCalls = new Map()
  return g.__swiftNotifiedCalls
}

function keyOf(value: string): string {
  return value.trim().toLowerCase()
}

export function rememberNotified(keys: Array<string | undefined | null>): void {
  const now = Date.now()
  const map = store()
  for (const key of keys) {
    if (key && key.trim()) map.set(keyOf(key), now)
  }
}

export function wasNotified(keys: Array<string | undefined | null>): boolean {
  const now = Date.now()
  const map = store()
  return keys.some((key) => {
    if (!key || !key.trim()) return false
    const at = map.get(keyOf(key))
    return at != null && now - at < TTL_MS
  })
}

/** Confirmation texts already sent on a call, so send_sms doesn't double up with create_booking. */
type Texted = { to: string; text: string; sent: boolean; at: number }
const gt = globalThis as unknown as { __swiftTextedCalls?: Map<string, Texted> }

function textedStore(): Map<string, Texted> {
  if (!gt.__swiftTextedCalls) gt.__swiftTextedCalls = new Map()
  return gt.__swiftTextedCalls
}

export function rememberTexted(callId: string | undefined, to: string, text: string, sent: boolean): void {
  if (!callId) return
  textedStore().set(keyOf(callId), { to, text, sent, at: Date.now() })
}

export function textedOnCall(callId: string | undefined): { to: string; text: string; sent: boolean } | null {
  if (!callId) return null
  const hit = textedStore().get(keyOf(callId))
  return hit && Date.now() - hit.at < TTL_MS ? { to: hit.to, text: hit.text, sent: hit.sent } : null
}
