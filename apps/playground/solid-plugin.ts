import { transform } from '@solidjs/compiler'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

const solidSources = /\/(?:packages\/nude-solid\/src|apps\/playground\/src\/nude-solid\/solid)\//
const virtualId = 'virtual:nude-solid-demos'

const solidStories = (): Plugin => ({
	name: 'nude-solid-stories',
	enforce: 'pre',
	resolveId(id) {
		if (id === virtualId) return `\0${virtualId}`
	},
	load(id) {
		if (id === `\0${virtualId}`) {
			const demos = fileURLToPath(new URL('./src/nude-solid/solid/demos.tsx', import.meta.url))
			return `export { mountDemo } from ${JSON.stringify(demos)}`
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
