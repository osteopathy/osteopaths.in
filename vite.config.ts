import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { tempoVitePlugin } from 'tempo-sdk'

const config = defineConfig({
	resolve: {
		tsconfigPaths: true,
	},
	server: {
		allowedHosts: ['preview.q1b.dev'],
	},
  plugins: [
    devtools(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tempoVitePlugin(),
    tailwindcss(),
    tanstackStart(),
		viteReact(),
		babel({
			presets: [reactCompilerPreset()]
		})
  ],
})

export default config
