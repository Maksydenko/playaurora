import { useDrag } from '@use-gesture/react'

import { Direction } from '../enums'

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
 * @param onTap - Called when the gesture is a tap.
 * @param toDirection - Maps the finger movement to a direction. Omit it to use the library swipe axis.
 * @remarks Listens for pointer events on `window` through `@use-gesture/react`. A tap and a swipe are whatever that library reports. Mouse and pen input are ignored.
 */
export const useSwipe = (
  onSwipe: (dir: Direction) => void,
  onTap?: () => void,
  toDirection?: (dx: number, dy: number) => Direction | null
): void => {
  useDrag(
    ({ event, last, movement: [dx, dy], swipe: [swipeX, swipeY], tap }) => {
      if (!last || !isTouchInput(event)) {
        return
      }

      if (tap) {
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
        keys: false
      },
      preventScroll: false,
      target: window
    }
  )
}
