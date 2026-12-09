import type { Preview } from '@storybook/tanstack-react'

import '@/app/styles/globals.scss'
import './preview.scss'

const preview: Preview = {
  initialGlobals: {
    backgrounds: {
      value: 'app'
    }
  },
  parameters: {
    backgrounds: {
      options: {
        app: {
          name: 'App',
          value: 'var(--main-bg-gradient)'
        },
        dark: {
          name: 'Dark',
          value: 'var(--dark-color)'
        },
        light: {
          name: 'Light',
          value: 'var(--light-color)'
        },
        main: {
          name: 'Main',
          value: 'var(--main-color)'
        }
      }
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i
      }
    },
    layout: 'centered'
  },
  tags: ['autodocs']
}

export default preview
