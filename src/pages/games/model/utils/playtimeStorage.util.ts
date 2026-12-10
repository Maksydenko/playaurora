import type { GameId } from '@/shared/config'

import { playtime } from '../constants'

type PlaytimeMap = Partial<Record<string, number>>

const listeners = new Set<() => void>()

const isPlaytimeMilliseconds = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

/**
 * Copies entries whose totals are finite and non-negative, and skips the rest.
 */
const toPlaytimeMap = (value: unknown): PlaytimeMap => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {}
  }

  const map: PlaytimeMap = {}

  for (const [key, item] of Object.entries(value)) {
    if (!isPlaytimeMilliseconds(item)) {
      continue
    }

    map[key] = item
  }

  return map
}

const readMap = (): null | PlaytimeMap => {
  let raw: null | string

  try {
    raw = localStorage.getItem(playtime.storageKey)
  } catch {
    return null
  }

  if (!raw) {
    return {}
  }

  try {
    const parsed: unknown = JSON.parse(raw)

    return toPlaytimeMap(parsed)
  } catch {
    return {}
  }
}

const writeMap = (value: PlaytimeMap): boolean => {
  try {
    localStorage.setItem(playtime.storageKey, JSON.stringify(value))

    return true
  } catch {
    return false
  }
}

const notify = (): void => {
  listeners.forEach(listener => {
    listener()
  })
}

/**
 * Per-game playtime kept in localStorage, in milliseconds.
 */
export const playtimeStorage = {
  /**
   * Adds elapsed milliseconds for one game and tells subscribers.
   *
   * @param gameId - Game that was open.
   * @param milliseconds - Time to add. Non-positive and non-finite values are ignored.
   * @returns `true` when the time is saved. `false` when `milliseconds` is not
   * finite or not positive, when storage cannot be read, or when the write fails.
   */
  add(gameId: GameId, milliseconds: number): boolean {
    if (!Number.isFinite(milliseconds) || milliseconds <= 0) {
      return false
    }

    const stored = readMap()

    if (stored === null) {
      return false
    }

    const current = stored[gameId] ?? 0

    stored[gameId] = current + milliseconds

    if (!writeMap(stored)) {
      return false
    }

    notify()

    return true
  },

  /**
   * Reads the saved milliseconds for one game.
   *
   * @param gameId - Game whose total is needed.
   * @returns Stored duration, or `0` when nothing valid is saved.
   */
  read(gameId: GameId): number {
    return readMap()?.[gameId] ?? 0
  },

  /**
   * Runs `listener` after this tab saves a new total.
   *
   * @param listener - Called with no arguments after a successful write.
   * @returns Stops the subscription.
   */
  subscribe(listener: () => void): () => void {
    listeners.add(listener)

    return () => {
      listeners.delete(listener)
    }
  }
}
