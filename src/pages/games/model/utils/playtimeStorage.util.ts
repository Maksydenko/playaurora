import type { GameId } from '@/shared/config'

import { playtime } from '../constants'

type PlaytimeMap = Partial<Record<GameId, number>>

const listeners = new Set<() => void>()

const isPlaytimeMap = (value: unknown): value is PlaytimeMap => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false
  }

  return Object.values(value).every(
    item => typeof item === 'number' && Number.isFinite(item) && item >= 0
  )
}

const readMap = (): PlaytimeMap => {
  try {
    const raw = localStorage.getItem(playtime.storageKey)

    if (!raw) {
      return {}
    }

    const parsed: unknown = JSON.parse(raw)

    if (!isPlaytimeMap(parsed)) {
      return {}
    }

    return parsed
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
   * @param milliseconds - Time to add. Non-positive values are ignored.
   */
  add(gameId: GameId, milliseconds: number): void {
    if (milliseconds <= 0) {
      return
    }

    const stored = readMap()
    const current = stored[gameId] ?? 0

    stored[gameId] = current + milliseconds

    if (!writeMap(stored)) {
      return
    }

    notify()
  },

  /**
   * Reads the saved milliseconds for one game.
   *
   * @param gameId - Game whose total is needed.
   * @returns Stored duration, or `0` when nothing valid is saved.
   */
  read(gameId: GameId): number {
    return readMap()[gameId] ?? 0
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
