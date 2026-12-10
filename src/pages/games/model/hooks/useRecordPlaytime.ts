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

const isAbortError = (err: unknown): boolean =>
  err instanceof DOMException && err.name === 'AbortError'

/**
 * Saves time spent in the open game while this browser tab is allowed to record.
 *
 * @remarks
 * A hidden or unfocused tab does not add time. The shared lock name is
 * intentional, so two tabs cannot record at the same time. When the browser
 * supports the Web Locks API, the next tab waits in the queue until the holder
 * releases the lock. Accumulated time is saved at the heartbeat interval, then
 * again when the session ends.
 */
export const useRecordPlaytime = (): void => {
  const gameId = useAtomValue(gameAtom)

  /**
   * Remembers when the open game became the active tab and writes that time
   * while the session stays open.
   *
   * @remarks
   * Time already accumulated is stored at the heartbeat interval. Hide, blur,
   * page close, and closing the game store whatever is left, so a crash keeps
   * the saved time and drops only the unfinished interval.
   */
  useEffect(() => {
    if (!gameId) {
      return
    }

    let heartbeatId: null | number = null
    let isStopped = false
    let sessionStartedAt: null | number = null
    const lifetimeAbort = new AbortController()

    const clearHeartbeat = () => {
      if (heartbeatId === null) {
        return
      }

      window.clearInterval(heartbeatId)
      heartbeatId = null
    }

    const saveElapsed = () => {
      if (sessionStartedAt === null) {
        return
      }

      const elapsed = Math.floor(performance.now() - sessionStartedAt)

      if (elapsed <= 0) {
        return
      }

      // Whole milliseconds only: the fractional remainder stays on the anchor.
      if (!playtimeStorage.add(gameId, elapsed)) {
        return
      }

      sessionStartedAt += elapsed
    }

    const beginSession = () => {
      if (sessionStartedAt !== null) {
        return
      }

      sessionStartedAt = performance.now()
      heartbeatId = window.setInterval(saveElapsed, playtime.heartbeatMs)
    }

    const endSession = () => {
      clearHeartbeat()
      saveElapsed()
      sessionStartedAt = null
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
          lifetimeAbort.signal.removeEventListener('abort', finish)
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
          endSession()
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
        window.addEventListener('pagehide', stopSession, { once: true })
        lifetimeAbort.signal.addEventListener('abort', stopSession, {
          once: true
        })

        const runSession = async () => {
          if (sessionAbort.signal.aborted || !isTabActive()) {
            return
          }

          beginSession()

          try {
            await holdUntil(sessionAbort.signal)
          } finally {
            endSession()
          }
        }

        try {
          if (navigator.locks) {
            await navigator.locks.request(
              playtime.lockName,
              { signal: sessionAbort.signal },
              runSession
            )
          } else {
            // No Web Locks API: tabs are not coordinated, but only one window has focus.
            await runSession()
          }
        } catch (err) {
          if (!isAbortError(err)) {
            throw err
          }
        } finally {
          document.removeEventListener('visibilitychange', onHide)
          window.removeEventListener('blur', stopSession)
          window.removeEventListener('pagehide', stopSession)
          lifetimeAbort.signal.removeEventListener('abort', stopSession)
        }
      }
    }

    void recordWhileActive().catch((err: unknown) => {
      if (isAbortError(err)) {
        return
      }

      console.error('Failed to record playtime', err)
    })

    return () => {
      isStopped = true
      lifetimeAbort.abort()
      endSession()
    }
  }, [gameId])
}
