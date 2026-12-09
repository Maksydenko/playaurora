import { type JSX, useEffect, useState } from 'react'

import { TbClockHour10Filled } from 'react-icons/tb'

import type { GameId } from '@/shared/config'
import { Transition } from '@/shared/ui'

import { usePlaytimeLabel } from '../../../model'

import s from './Playtime.module.scss'

interface PlaytimeProps {
  gameId: GameId | null
  isEnabled?: boolean
}

export const Playtime = ({
  gameId,
  isEnabled = import.meta.env.DEV
}: PlaytimeProps): JSX.Element | null => {
  const played = usePlaytimeLabel(gameId)
  const [visiblePlaytime, setVisiblePlaytime] = useState(played)

  /**
   * Keeps the last label so the leave transition can finish after the badge hides.
   */
  useEffect(() => {
    if (!played) {
      return
    }

    setVisiblePlaytime(played)
  }, [played])

  if (!isEnabled || !visiblePlaytime) {
    return null
  }

  return (
    <Transition className={s.playtime} isShow={Boolean(played)}>
      <div aria-label={visiblePlaytime.label} className={s.playtime__body}>
        <TbClockHour10Filled className={s.playtime__icon} aria-hidden />
        <span>{visiblePlaytime.text}</span>
      </div>
    </Transition>
  )
}
