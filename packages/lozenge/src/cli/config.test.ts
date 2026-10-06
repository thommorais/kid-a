import { describe, expect, it } from 'vitest'
import { parseConfig } from './config.ts'

const configPath = '/app/lozenge.config.json'
const valid = { lucide: ['share'], sprite: 'public/icons/sprite.svg', types: 'src/icons.gen.ts' }

describe('parseConfig', () => {
	it('resolves output paths against the config file directory', () => {
		expect(parseConfig(valid, configPath)).toEqual({
			root: '/app',
			icons: {
				heroicons: [],
				lucide: ['share'],
				material: [],
				phosphor: [],
				radix: [],
				'simple-icons': [],
				tabler: [],
			},
			local: undefined,
			sprite: '/app/public/icons/sprite.svg',
			types: '/app/src/icons.gen.ts',
		})
	})

	it('reads one list per library', () => {
		const config = parseConfig(
			{
				...valid,
				heroicons: ['trash-solid'],
				material: ['10k', 'delete-outlined'],
				phosphor: ['trash-bold'],
				radix: ['cross-1'],
				'simple-icons': ['github'],
				tabler: ['trash-filled'],
			},
			configPath,
		)
		expect(config.icons).toEqual({
			heroicons: ['trash-solid'],
			lucide: ['share'],
			material: ['10k', 'delete-outlined'],
			phosphor: ['trash-bold'],
			radix: ['cross-1'],
			'simple-icons': ['github'],
			tabler: ['trash-filled'],
		})
	})

	it('resolves the local directory against the config file directory', () => {
		expect(parseConfig({ ...valid, local: 'src/icons' }, configPath).local).toBe('/app/src/icons')
	})

	it('sorts and dedupes icon names', () => {
		const config = parseConfig({ ...valid, lucide: ['trash', 'arrow-up', 'trash'] }, configPath)
		expect(config.icons.lucide).toEqual(['arrow-up', 'trash'])
	})

	it.each([
		['a non object', []],
		['a library list that is not an array', { ...valid, lucide: 'share' }],
		['a non string icon name', { ...valid, lucide: [1] }],
		['an icon name that is not kebab-case', { ...valid, phosphor: ['../secret'] }],
		['a local directory that is not a path', { ...valid, local: ['src/icons'] }],
		['an unknown key', { ...valid, phospor: ['trash'] }],
		['a missing sprite path', { ...valid, sprite: undefined }],
		['an empty types path', { ...valid, types: '' }],
	])('rejects %s', (_label, raw) => {
		expect(() => parseConfig(raw, configPath)).toThrow(configPath)
	})
})
