import type { PluginOption } from 'vite'

import type { StorybookConfig } from '@storybook/tanstack-react'

const APP_ONLY_PLUGIN_NAMES = new Set([
  'react-refresh-ignored-route-exports',
  'react-refresh-route-components',
  'react-stable-hmr-split-route-components'
])

const APP_ONLY_PLUGIN_PREFIXES = [
  '@tanstack/devtools',
  'tanstack-router',
  'tanstack:router'
] as const

const isNamedPlugin = (plugin: PluginOption): plugin is { name: string } => {
  if (!plugin || typeof plugin !== 'object' || Array.isArray(plugin)) {
    return false
  }

  return 'name' in plugin && typeof plugin.name === 'string'
}

const isAppOnlyPlugin = (plugin: PluginOption): boolean => {
  if (!isNamedPlugin(plugin)) {
    return false
  }

  if (APP_ONLY_PLUGIN_NAMES.has(plugin.name)) {
    return true
  }

  return APP_ONLY_PLUGIN_PREFIXES.some(prefix => plugin.name.startsWith(prefix))
}

const withoutAppOnlyPlugins = (
  plugins: PluginOption[] | undefined
): PluginOption[] => {
  if (!plugins) {
    return []
  }

  return plugins.flatMap(plugin => {
    if (Array.isArray(plugin)) {
      return [withoutAppOnlyPlugins(plugin)]
    }

    if (isAppOnlyPlugin(plugin)) {
      return []
    }

    return [plugin]
  })
}

const config: StorybookConfig = {
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/tanstack-react',
  stories: ['../src/**/*.stories.tsx'],
  viteFinal: async viteConfig => {
    viteConfig.plugins = withoutAppOnlyPlugins(viteConfig.plugins)

    return viteConfig
  }
}

export default config
