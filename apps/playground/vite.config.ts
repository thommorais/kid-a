import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { defaultClientConditions, defineConfig } from 'vite'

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
			const { exports } = JSON.parse(readFileSync(manifestPath, 'utf8'))
			return Object.entries(exports)
				.filter(([subpath, target]) => subpath.endsWith('.css') && target['@journ/source'])
				.map(([subpath, target]) => [
					`${name}${subpath.slice(1)}`,
					join(dirname(manifestPath), target['@journ/source']),
				])
		}),
)

export default defineConfig({
	plugins: [tailwindcss()],
	resolve: {
		alias: sourceCssAliases,
		conditions: ['@journ/source', ...defaultClientConditions],
	},
})
