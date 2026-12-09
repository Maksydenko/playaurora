import { useNavigate, useRouterState } from '@tanstack/react-router'

import { Pathname } from '@/shared/config'

import { GamepadButton } from '../enums'

import { useGamepad } from './useGamepad'
import { useWindowListener } from './useWindowListener'

/**
 * Returns to the home route when Escape or the gamepad PS button is used
 * away from the home page.
 */
export const useGoHome = (): void => {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: state => state.location.pathname })

  const goHome = () => {
    if (pathname === Pathname.Home) {
      return
    }

    void navigate({ to: Pathname.Home })
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.code !== 'Escape') {
      return
    }

    goHome()
  }

  useWindowListener({
    listener: handleKeyDown,
    type: 'keydown'
  })

  useGamepad({
    onButton: btn => {
      if (btn !== GamepadButton.PS) {
        return
      }

      goHome()
    }
  })
}
