import { useWheel as useGestureWheel } from '@use-gesture/react'

/**
 * Calls `onScroll` with the wheel delta while the hook is mounted.
 *
 * @param onScroll - Receives the vertical wheel delta.
 * @remarks Listens on `window` through `@use-gesture/react`.
 */
export const useWheel = (onScroll: (deltaY: number) => void): void => {
  useGestureWheel(
    ({ delta: [, deltaY], last }) => {
      if (last || deltaY === 0) {
        return
      }

      onScroll(deltaY)
    },
    {
      eventOptions: { passive: true },
      target: window
    }
  )
}
