export type HisatorPlan = 'free' | 'pro' | 'max'

export interface HisatorLicenseStatus {
  plan: HisatorPlan
  isAdFree: boolean
  uid: string | null
  verifiedAt: number | null
  reason: 'lapsed' | 'unverified' | null
}

export type ApplyUidResult =
  | { ok: true; status: HisatorLicenseStatus }
  | { ok: false; reason: 'empty' | 'format' | 'not-pro' | 'rate-limit' | 'network' | 'storage' }

interface StoredLicenseRecord {
  uid: string
  plan: HisatorPlan | null
  verifiedAt: number | null
  checkedAt: number | null
  lapsed: boolean
}

// Shared storage key with Trivia / Study Atlas / Furusato / IT-lab / Company History
// so one HisatorNotebook UID registration covers all apps on pg-darksan.github.io.
const ADFREE_ENDPOINT = 'https://api.hisator-notebook.com/adfree'
export const ADFREE_STORAGE_KEY = 'trivia-lab.adfree-uid.v1'
export const AD_SCHEDULE_KEY = 'sns-signup-hub.ad-schedule.v1'

export const AD_INTERVAL_MS = 30 * 60 * 1000
export const AD_INITIAL_DELAY_MS = 5 * 1000
const REVERIFY_INTERVAL_MS = 12 * 60 * 60 * 1000
const OFFLINE_GRACE_MS = 14 * 24 * 60 * 60 * 1000
const REQUEST_TIMEOUT_MS = 15000
export const UID_PATTERN = /^[A-Za-z0-9._-]{1,128}$/
const AD_FREE_PLANS = new Set<HisatorPlan>(['free', 'pro', 'max'])

function isValidPlan(value: unknown): value is HisatorPlan {
  return typeof value === 'string' && AD_FREE_PLANS.has(value as HisatorPlan)
}

function createFreeStatus(
  uid: string | null,
  reason: 'lapsed' | 'unverified' | null,
): HisatorLicenseStatus {
  return {
    plan: 'free',
    isAdFree: false,
    uid,
    verifiedAt: null,
    reason,
  }
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // ignore storage errors
  }
}

export function normalizeUid(raw: string): string {
  return raw.replace(/\s+/g, '')
}

function readRecord(): StoredLicenseRecord | null {
  const raw = safeGet(ADFREE_STORAGE_KEY)
  if (!raw) return null
  try {
    const rec = JSON.parse(raw) as Partial<StoredLicenseRecord>
    if (!rec || typeof rec.uid !== 'string' || !UID_PATTERN.test(rec.uid)) return null
    return {
      uid: rec.uid,
      plan: isValidPlan(rec.plan) ? rec.plan : null,
      verifiedAt: typeof rec.verifiedAt === 'number' && Number.isFinite(rec.verifiedAt) ? rec.verifiedAt : null,
      checkedAt: typeof rec.checkedAt === 'number' && Number.isFinite(rec.checkedAt) ? rec.checkedAt : null,
      lapsed: rec.lapsed === true,
    }
  } catch {
    return null
  }
}

function writeRecord(rec: StoredLicenseRecord): boolean {
  return safeSet(ADFREE_STORAGE_KEY, JSON.stringify(rec))
}

function statusFromRecord(rec: StoredLicenseRecord | null): HisatorLicenseStatus {
  if (!rec) return createFreeStatus(null, null)
  if (rec.lapsed || !rec.plan) return createFreeStatus(rec.uid, 'lapsed')
  if (!rec.verifiedAt || Date.now() - rec.verifiedAt > OFFLINE_GRACE_MS) {
    return createFreeStatus(rec.uid, 'unverified')
  }
  return {
    plan: rec.plan,
    isAdFree: true,
    uid: rec.uid,
    verifiedAt: rec.verifiedAt,
    reason: null,
  }
}

export function getStoredLicenseStatus(): HisatorLicenseStatus {
  return statusFromRecord(readRecord())
}

async function lookupUid(
  uid: string,
): Promise<
  | { ok: true; adFree: boolean; plan: HisatorPlan }
  | { ok: false; reason: 'format' | 'rate-limit' | 'network' }
> {
  const controller = typeof AbortController === 'function' ? new AbortController() : null
  const timer = controller
    ? window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    : null
  try {
    const res = await fetch(`${ADFREE_ENDPOINT}?uid=${encodeURIComponent(uid)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
    })
    if (res.status === 400) return { ok: false, reason: 'format' }
    if (res.status === 429) return { ok: false, reason: 'rate-limit' }
    if (!res.ok) return { ok: false, reason: 'network' }
    const data = (await res.json().catch(() => null)) as { adFree?: unknown; plan?: unknown } | null
    if (!data || typeof data.adFree !== 'boolean') return { ok: false, reason: 'network' }
    const plan: HisatorPlan = isValidPlan(data.plan) ? data.plan : 'free'
    return { ok: true, adFree: data.adFree === true, plan }
  } catch {
    return { ok: false, reason: 'network' }
  } finally {
    if (timer !== null) window.clearTimeout(timer)
  }
}

export async function applyHisatorUid(rawUid: string): Promise<ApplyUidResult> {
  const uid = normalizeUid(rawUid)
  if (!uid) return { ok: false, reason: 'empty' }
  if (!UID_PATTERN.test(uid)) return { ok: false, reason: 'format' }
  const result = await lookupUid(uid)
  if (!result.ok) return result
  if (!result.adFree) return { ok: false, reason: 'not-pro' }
  const now = Date.now()
  if (
    !writeRecord({
      uid,
      plan: result.plan,
      verifiedAt: now,
      checkedAt: now,
      lapsed: false,
    })
  ) {
    return { ok: false, reason: 'storage' }
  }
  return { ok: true, status: getStoredLicenseStatus() }
}

export function clearHisatorUid(): HisatorLicenseStatus {
  safeRemove(ADFREE_STORAGE_KEY)
  return createFreeStatus(null, null)
}

let inFlightReverify: Promise<HisatorLicenseStatus> | null = null

export function reverifyHisatorUid(force = false): Promise<HisatorLicenseStatus> {
  const rec = readRecord()
  if (!rec) return Promise.resolve(createFreeStatus(null, null))
  if (!force && rec.checkedAt && Date.now() - rec.checkedAt < REVERIFY_INTERVAL_MS) {
    return Promise.resolve(statusFromRecord(rec))
  }
  if (inFlightReverify) return inFlightReverify

  inFlightReverify = lookupUid(rec.uid)
    .then((result) => {
      const latest = readRecord()
      if (!latest || latest.uid !== rec.uid) return getStoredLicenseStatus()
      const now = Date.now()
      if (result.ok) {
        writeRecord(
          result.adFree
            ? { uid: rec.uid, plan: result.plan, verifiedAt: now, checkedAt: now, lapsed: false }
            : {
                uid: rec.uid,
                plan: null,
                verifiedAt: latest.verifiedAt,
                checkedAt: now,
                lapsed: true,
              },
        )
      } else {
        writeRecord({ ...latest, checkedAt: now })
      }
      return getStoredLicenseStatus()
    })
    .finally(() => {
      inFlightReverify = null
    })

  return inFlightReverify
}

export function readNextAdAt(): number | null {
  const raw = safeGet(AD_SCHEDULE_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { nextShowAt?: unknown }
    if (
      parsed &&
      typeof parsed.nextShowAt === 'number' &&
      Number.isFinite(parsed.nextShowAt) &&
      parsed.nextShowAt > 0
    ) {
      const cap = Date.now() + AD_INTERVAL_MS
      if (parsed.nextShowAt > cap) {
        safeSet(AD_SCHEDULE_KEY, JSON.stringify({ nextShowAt: cap }))
        return cap
      }
      return parsed.nextShowAt
    }
  } catch {
    // ignore corrupted storage
  }
  return null
}

export function writeNextAdAt(timestampMs: number): void {
  safeSet(AD_SCHEDULE_KEY, JSON.stringify({ nextShowAt: timestampMs }))
}

export function ensureNextAdAt(): number {
  const existing = readNextAdAt()
  if (existing !== null) return existing
  const next = Date.now() + AD_INITIAL_DELAY_MS
  writeNextAdAt(next)
  return next
}

export function markAdShown(): void {
  writeNextAdAt(Date.now() + AD_INTERVAL_MS)
}
