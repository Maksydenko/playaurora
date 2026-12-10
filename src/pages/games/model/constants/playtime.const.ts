import { Time } from '@/shared/model'

/**
 * Where playtime is stored, which tab may record it, and how often an open
 * session is saved.
 */
export const playtime = {
  heartbeatMs: Time.MillisecondsInMinute,
  lockName: 'playtime',
  storageKey: 'playtime'
} as const
