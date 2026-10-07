import { describe, expect, it } from 'vitest'
import { memoryFileSystem } from '../testing/memory-file-system.ts'
import { loadConfig } from './load-config.ts'

const path = '/app/lozenge.config.json'

const load = (content: string | undefined) =>
	loadConfig(memoryFileSystem(content === undefined ? {} : { [path]: content }).fileSystem)(path)

describe('loadConfig', () => {
	it('resolves every path against the config file directory', async () => {
		const project = await load(
			JSON.stringify({ lucide: ['share'], local: 'src/icons', sprite: 'public/sprite.svg', types: 'src/icons.gen.ts' }),
		)

		expect(project.ok && project.value).toMatchObject({
			root: '/app',
			local: '/app/src/icons',
			sprite: '/app/public/sprite.svg',
			types: '/app/src/icons.gen.ts',
		})
	})

	it('leaves local unset when the config has none', async () => {
		const project = await load(JSON.stringify({ sprite: 'sprite.svg', types: 'icons.gen.ts' }))

		expect(project.ok && project.value.local).toBeUndefined()
	})

	it.each([
		['a missing file', undefined, 'not found'],
		['invalid JSON', '{', 'not valid JSON'],
		['an invalid config', '{"sprite":"sprite.svg"}', '"types"'],
	])('fails on %s, naming the config file', async (_label, content, reason) => {
		const project = await load(content)

		expect(!project.ok && project.error).toContain(path)
		expect(!project.ok && project.error).toContain(reason)
	})
})
