import { Time } from '@/shared/model'

/**
 * Where playtime is stored, which tab may record it, and how soon another tab
 * retries when the recorder is already taken.
 */
export const playtime = {
  lockName: 'playtime',
  lockRetryMs: Time.MillisecondsInSecond,
  storageKey: 'playtime'
} as const
