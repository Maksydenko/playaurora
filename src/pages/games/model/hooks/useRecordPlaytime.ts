import { useEffect } from 'react'

import { useAtomValue } from 'jotai'

import { gameAtom } from '@/shared/model'

import { playtime } from '../constants'

import { playtimeStorage } from '../utils'

const holdUntil = (signal: AbortSignal): Promise<void> =>
  new Promise(resolve => {
    if (signal.aborted) {
      resolve()

      return
    }

    signal.addEventListener(
      'abort',
      () => {
        resolve()
      },
      { once: true }
    )
  })

const delay = (milliseconds: number, signal: AbortSignal): Promise<void> =>
  new Promise(resolve => {
    if (signal.aborted) {
      resolve()

      return
    }

    const timeoutId = window.setTimeout(resolve, milliseconds)

    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timeoutId)
        resolve()
      },
      { once: true }
    )
  })

/**
 * Saves time spent in the open game while this browser tab is allowed to record.
 *
 * @remarks
 * A hidden or unfocused tab does not add time. When the browser supports the
 * Web Locks API, only one tab holds the recorder, so another open tab cannot
 * count the same session.
 */
export const useRecordPlaytime = (): void => {
  const gameId = useAtomValue(gameAtom)

  /**
   * Remembers when the open game became the active tab and writes the difference
   * when that session ends.
   *
   * @remarks
   * The total is saved on tab hide, window blur, page close, and when the game
   * closes. Nothing is written on a timer, so a crash before one of those
   * events drops only the current session.
   */
  useEffect(() => {
    if (!gameId) {
      return
    }

    let sessionStartedAt: null | number = null
    let isStopped = false
    const lifetimeAbort = new AbortController()

    const beginSession = () => {
      sessionStartedAt = Date.now()
    }

    const endSession = () => {
      if (sessionStartedAt === null) {
        return
      }

      const elapsed = Date.now() - sessionStartedAt

      sessionStartedAt = null

      if (elapsed <= 0) {
        return
      }

      playtimeStorage.add(gameId, elapsed)
    }

    const isTabActive = (): boolean =>
      document.visibilityState === 'visible' && document.hasFocus()

    const waitUntilActive = () =>
      new Promise<void>(resolve => {
        if (isTabActive() || lifetimeAbort.signal.aborted) {
          resolve()

          return
        }

        const finish = () => {
          document.removeEventListener('visibilitychange', onActive)
          window.removeEventListener('focus', onActive)
          resolve()
        }

        const onActive = () => {
          if (!isTabActive()) {
            return
          }

          finish()
        }

        document.addEventListener('visibilitychange', onActive)
        window.addEventListener('focus', onActive)
        lifetimeAbort.signal.addEventListener('abort', finish, { once: true })
      })

    const recordWhileActive = async () => {
      while (!isStopped) {
        await waitUntilActive()

        if (isStopped) {
          return
        }

        if (!isTabActive()) {
          continue
        }

        const sessionAbort = new AbortController()

        const stopSession = () => {
          sessionAbort.abort()
        }

        const onHide = () => {
          if (document.visibilityState === 'visible') {
            return
          }

          stopSession()
        }

        document.addEventListener('visibilitychange', onHide)
        window.addEventListener('blur', stopSession)
        lifetimeAbort.signal.addEventListener('abort', stopSession, {
          once: true
        })
        window.addEventListener('pagehide', stopSession, { once: true })

        let didHold = false

        try {
          if (navigator.locks) {
            await navigator.locks.request(
              playtime.lockName,
              { ifAvailable: true },
              async lock => {
                if (!lock) {
                  return
                }

                didHold = true
                beginSession()
                await holdUntil(sessionAbort.signal)
                endSession()
              }
            )
          } else {
            didHold = true
            beginSession()
            await holdUntil(sessionAbort.signal)
            endSession()
          }
        } finally {
          document.removeEventListener('visibilitychange', onHide)
          window.removeEventListener('blur', stopSession)
          window.removeEventListener('pagehide', stopSession)
        }

        if (isStopped || didHold || !isTabActive()) {
          continue
        }

        await delay(playtime.lockRetryMs, lifetimeAbort.signal)
      }
    }

    void recordWhileActive()

    return () => {
      isStopped = true
      lifetimeAbort.abort()
      endSession()
    }
  }, [gameId])
}
