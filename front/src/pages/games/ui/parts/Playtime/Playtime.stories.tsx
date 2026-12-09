import type { Meta, StoryObj } from '@storybook/tanstack-react'

import { GameId } from '@/shared/config'

import { Playtime } from './Playtime'

const meta = {
  component: Playtime,
  parameters: {
    layout: 'fullscreen'
  },
  title: 'Pages/Playtime'
} satisfies Meta<typeof Playtime>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    gameId: GameId.CrossyRoad,
    isEnabled: true
  }
}
