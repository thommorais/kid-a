import { describe, expect, it } from 'vitest'
import { parseConfig } from './config.ts'

const configPath = '/app/lozenge.config.json'
const valid = { lucide: ['share'], sprite: 'public/icons/sprite.svg', types: 'src/icons.gen.ts' }

describe('parseConfig', () => {
	it('resolves output paths against the config file directory', () => {
		expect(parseConfig(valid, configPath)).toEqual({
			lucide: ['share'],
			sprite: '/app/public/icons/sprite.svg',
			types: '/app/src/icons.gen.ts',
		})
	})

	it('sorts and dedupes icon names', () => {
		const config = parseConfig({ ...valid, lucide: ['trash', 'arrow-up', 'trash'] }, configPath)
		expect(config.lucide).toEqual(['arrow-up', 'trash'])
	})

	it.each([
		['a non object', []],
		['a missing lucide list', { ...valid, lucide: undefined }],
		['a non string icon name', { ...valid, lucide: [1] }],
		['an icon name that is not kebab-case', { ...valid, lucide: ['../secret'] }],
		['a missing sprite path', { ...valid, sprite: undefined }],
		['an empty types path', { ...valid, types: '' }],
	])('rejects %s', (_label, raw) => {
		expect(() => parseConfig(raw, configPath)).toThrow(configPath)
	})
})
