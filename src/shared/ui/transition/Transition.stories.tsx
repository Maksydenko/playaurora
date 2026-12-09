import { type JSX, useState } from 'react'

import type { Meta, StoryObj } from '@storybook/tanstack-react'

import { Transition } from './Transition'

import s from './Transition.stories.module.scss'

const TransitionStory = (): JSX.Element => {
  const [isShow, setIsShow] = useState(true)

  return (
    <div className={s.transitionStory}>
      <div className={s.transitionStory__body}>
        <button
          className={s.transitionStory__button}
          type="button"
          onClick={() => {
            setIsShow(prev => !prev)
          }}
        >
          {isShow ? 'Hide' : 'Show'}
        </button>
        <Transition className={s.transitionStory__content} isShow={isShow}>
          <p>Content</p>
        </Transition>
      </div>
    </div>
  )
}

const meta = {
  args: {
    children: 'Content',
    isShow: true
  },
  component: Transition,
  title: 'Shared/Transition'
} satisfies Meta<typeof Transition>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => <TransitionStory />
}
