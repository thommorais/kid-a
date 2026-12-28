import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { defaultClientConditions, defineConfig } from 'vite'
import { solidSources, solidStories } from './solid-plugin'

const require = createRequire(import.meta.url)
const pkg = JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8'))

// @tailwindcss/vite replaces `conditions` when it resolves CSS imports, so
// @journ/source never reaches them. Aliases still do, so each installed
// @journ package's CSS exports are mapped to their @journ/source target.
const sourceCssAliases = Object.fromEntries(
	Object.keys(pkg.dependencies)
		.filter(name => name.startsWith('@journ/'))
		.flatMap(name => {
			const manifestPath = require.resolve(`${name}/package.json`)
			const { exports }: { exports: Record<string, string | { '@journ/source'?: string }> } = JSON.parse(
				readFileSync(manifestPath, 'utf8'),
			)
			return Object.entries(exports).flatMap(([subpath, target]) => {
				if (!subpath.endsWith('.css') || typeof target === 'string' || !target['@journ/source']) return []
				return [[`${name}${subpath.slice(1)}`, join(dirname(manifestPath), target['@journ/source'])]]
			})
		}),
)

export default defineConfig({
	plugins: [solidStories(), react({ exclude: solidSources }), tailwindcss()],
	resolve: {
		dedupe: ['solid-js', '@solidjs/web'],
		alias: sourceCssAliases,
		conditions: ['@journ/source', ...defaultClientConditions],
	},
	optimizeDeps: {
		exclude: [
			'@journ/nude-solid',
			'@journ/bloom-solid',
			'@journ/lotus-solid',
			'@journ/ok-computer-solid',
			'@journ/reckoner-solid',
		],
		include: ['solid-js', '@solidjs/web'],
		esbuildOptions: { jsx: 'preserve' },
	},
})
