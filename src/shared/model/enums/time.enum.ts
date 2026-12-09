import type { ValueOf } from '../types'

const DAYS_IN_WEEK = 7
const HOURS_IN_DAY = 24
const MILLISECONDS_IN_SECOND = 1000
const MINUTES_IN_HOUR = 60
const SECONDS_IN_MINUTE = 60
const MILLISECONDS_IN_MINUTE = SECONDS_IN_MINUTE * MILLISECONDS_IN_SECOND
const MILLISECONDS_IN_HOUR = MINUTES_IN_HOUR * MILLISECONDS_IN_MINUTE
const MILLISECONDS_IN_DAY = HOURS_IN_DAY * MILLISECONDS_IN_HOUR

/**
 * Calendar and clock unit sizes.
 */
export const Time = {
  DaysInWeek: DAYS_IN_WEEK,
  HoursInDay: HOURS_IN_DAY,
  MillisecondsInDay: MILLISECONDS_IN_DAY,
  MillisecondsInHour: MILLISECONDS_IN_HOUR,
  MillisecondsInMinute: MILLISECONDS_IN_MINUTE,
  MillisecondsInSecond: MILLISECONDS_IN_SECOND,
  MillisecondsInWeek: DAYS_IN_WEEK * MILLISECONDS_IN_DAY,
  MinutesInHour: MINUTES_IN_HOUR,
  SecondsInMinute: SECONDS_IN_MINUTE
} as const
export type Time = ValueOf<typeof Time>
