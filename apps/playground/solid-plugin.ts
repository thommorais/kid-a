import { transform } from '@solidjs/compiler'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

const solidSources =
	/\/(?:packages\/(?:nude|bloom|lotus|ok-computer|reckoner)-solid\/src|apps\/playground\/src\/(?:nude|bloom|lotus|ok-computer|reckoner)-solid\/solid)\//
const demoModules = new Map([
	['virtual:reckoner-solid-demos', './src/reckoner-solid/solid/demos.tsx'],
	['virtual:ok-computer-solid-demos', './src/ok-computer-solid/solid/demos.tsx'],
	['virtual:nude-solid-demos', './src/nude-solid/solid/demos.tsx'],
	['virtual:bloom-solid-demos', './src/bloom-solid/solid/demos.tsx'],
	['virtual:bloom-solid-style-parity', './src/bloom-solid/solid/style-parity.tsx'],
	['virtual:lotus-solid-demos', './src/lotus-solid/solid/demos.tsx'],
	['virtual:lotus-solid-style-parity', './src/lotus-solid/solid/style-parity.tsx'],
])

const solidStories = (): Plugin => ({
	name: 'solid-stories',
	enforce: 'pre',
	resolveId(id) {
		if (demoModules.has(id)) return `\0${id}`
	},
	load(id) {
		const module = id.startsWith('\0') ? demoModules.get(id.slice(1)) : undefined
		if (module) {
			const demos = fileURLToPath(new URL(module, import.meta.url))
			return `export * from ${JSON.stringify(demos)}`
		}
	},
	transform(source, id) {
		const filename = id.split('?')[0] ?? id
		if (!solidSources.test(filename) || !filename.endsWith('.tsx')) return
		const result = transform(source, {
			filename,
			generate: 'dom',
			dev: this.environment?.mode !== 'build',
			sourceMap: true,
		})
		return { code: result.code, map: result.map ? JSON.parse(result.map) : null }
	},
})

export { solidSources, solidStories }
