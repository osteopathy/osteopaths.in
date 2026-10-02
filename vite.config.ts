import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { tempoVitePlugin } from 'tempo-sdk'

// TEMP (decision board): lets the /decide page save its choices to one file on
// disk so they can be read back. Dev server only: it never runs in a build, and
// it can write exactly one fixed path. Remove with src/routes/decide.tsx.
function tempDecisionBoardSave(): Plugin {
	return {
		name: 'temp-decision-board-save',
		apply: 'serve',
		configureServer(server) {
			server.middlewares.use('/__decisions', (request, response) => {
				if (request.method !== 'POST') {
					response.statusCode = 405
					response.end()
					return
				}
				let body = ''
				request.on('data', (chunk: Buffer) => {
					body += chunk.toString()
					if (body.length > 1_000_000) request.destroy()
				})
				request.on('end', () => {
					try {
						const parsed: unknown = JSON.parse(body)
						const dir = resolve(server.config.root, '.plan/maps/provider-onboarding-settings-simplification/decisions')
						mkdirSync(dir, { recursive: true })
						writeFileSync(resolve(dir, 'board.json'), JSON.stringify(parsed, null, 2))
						response.setHeader('content-type', 'application/json')
						response.end(JSON.stringify({ ok: true }))
					} catch {
						response.statusCode = 400
						response.end(JSON.stringify({ ok: false }))
					}
				})
			})
		},
	}
}

const config = defineConfig({
	resolve: {
		tsconfigPaths: true,
	},
  plugins: [
    tempDecisionBoardSave(),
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
