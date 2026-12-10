import { useEffect, useState } from 'react'

import type { GameId } from '@/shared/config'

import { playtime } from '../constants'

import { type PlaytimeLabel, playtimeStorage, toPlaytimeLabel } from '../utils'

/**
 * Playtime label for a game, in minutes until an hour is reached.
 *
 * @param gameId - Catalog game whose stored time is shown. `null` clears the label.
 * @returns Badge text, or `null` when the floored playtime is still zero.
 */
export const usePlaytimeLabel = (
  gameId: GameId | null
): null | PlaytimeLabel => {
  const [playtimeLabel, setPlaytimeLabel] = useState(() =>
    gameId ? toPlaytimeLabel(playtimeStorage.read(gameId)) : null
  )

  /**
   * Reloads the label when this tab saves playtime or another tab writes the same key.
   */
  useEffect(() => {
    if (!gameId) {
      setPlaytimeLabel(null)

      return
    }

    const sync = () => {
      setPlaytimeLabel(toPlaytimeLabel(playtimeStorage.read(gameId)))
    }

    sync()

    const unsubscribe = playtimeStorage.subscribe(sync)

    const handleStorage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== playtime.storageKey) {
        return
      }

      sync()
    }

    window.addEventListener('storage', handleStorage)

    return () => {
      unsubscribe()
      window.removeEventListener('storage', handleStorage)
    }
  }, [gameId])

  return playtimeLabel
}
