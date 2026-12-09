import { Time } from '@/shared/model'

/**
 * Short playtime text and the accessible name for the same duration.
 */
export interface PlaytimeLabel {
  label: string
  text: string
}

/**
 * Formats stored playtime as floored minutes, then as the nearest hour.
 *
 * @param milliseconds - Elapsed playtime saved for a game.
 * @returns Badge text, or `null` when the floored duration is still zero.
 */
export const toPlaytimeLabel = (milliseconds: number): null | PlaytimeLabel => {
  const hours = Math.round(milliseconds / Time.MillisecondsInHour)

  if (milliseconds >= Time.MillisecondsInHour) {
    return {
      label: hours === 1 ? '1 hour played' : `${hours} hours played`,
      text: `${hours}h`
    }
  }

  const minutes = Math.floor(milliseconds / Time.MillisecondsInMinute)

  if (minutes === 0) {
    return null
  }

  return {
    label: minutes === 1 ? '1 minute played' : `${minutes} minutes played`,
    text: `${minutes}m`
  }
}
