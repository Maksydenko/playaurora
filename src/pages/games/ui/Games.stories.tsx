import type { Meta, StoryObj } from '@storybook/tanstack-react'

import { Games } from './Games'

const meta = {
  component: Games,
  parameters: {
    layout: 'fullscreen'
  },
  title: 'Pages/Games'
} satisfies Meta<typeof Games>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
