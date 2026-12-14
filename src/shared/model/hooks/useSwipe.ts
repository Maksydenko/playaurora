import { useDrag } from '@use-gesture/react'

import { Direction } from '../enums'

const TAP_MAX_DURATION = 500

const directionFromSwipe = (
  swipeX: number,
  swipeY: number
): Direction | null => {
  if (swipeX === 0 && swipeY === 0) {
    return null
  }

  if (swipeY === 0 || Math.abs(swipeX) > Math.abs(swipeY)) {
    return swipeX > 0 ? Direction.Right : Direction.Left
  }

  return swipeY > 0 ? Direction.Down : Direction.Up
}

const isTouchInput = (e: Event): boolean => {
  if (e.type.startsWith('touch')) {
    return true
  }

  return 'pointerType' in e && (e as PointerEvent).pointerType === 'touch'
}

/**
 * Reports swipes and taps from touch input.
 *
 * @param onSwipe - Called with the direction of a completed swipe.
 * @param onTap - Called when the gesture is a short tap.
 * @param toDirection - Maps the finger movement to a direction. Omit it to use the library swipe axis.
 * @remarks Listens for touch events on `window` through `@use-gesture/react`. Pointer events are not used because the browser cancels them when an axis-aligned move starts a native pan, so straight swipes never end. The library marks a tap from distance alone, so a touch held longer than half a second is not a tap. Mouse and pen input are ignored.
 */
export const useSwipe = (
  onSwipe: (dir: Direction) => void,
  onTap?: () => void,
  toDirection?: (dx: number, dy: number) => Direction | null
): void => {
  useDrag(
    ({
      elapsedTime,
      event,
      last,
      movement: [dx, dy],
      swipe: [swipeX, swipeY],
      tap
    }) => {
      if (!last || !isTouchInput(event)) {
        return
      }

      if (tap) {
        if (elapsedTime > TAP_MAX_DURATION) {
          return
        }

        onTap?.()

        return
      }

      if (toDirection && swipeX === 0 && swipeY === 0) {
        return
      }

      const direction = toDirection
        ? toDirection(dx, dy)
        : directionFromSwipe(swipeX, swipeY)

      if (!direction) {
        return
      }

      onSwipe(direction)
    },
    {
      eventOptions: {
        capture: true,
        passive: true
      },
      pointer: {
        capture: false,
        keys: false,
        touch: true
      },
      preventScroll: false,
      target: window
    }
  )
}
