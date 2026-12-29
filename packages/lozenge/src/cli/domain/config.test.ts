import { describe, expect, it } from 'vitest'
import { parseConfig } from './config.ts'
import { ok } from './result.ts'

const valid = { lucide: ['share'], sprite: 'public/icons/sprite.svg', types: 'src/icons.gen.ts' }

const iconsOf = (raw: unknown) => {
	const config = parseConfig(raw)
	return config.ok ? config.value.icons : undefined
}

describe('parseConfig', () => {
	it('defaults every library to no icons and local to none', () => {
		expect(parseConfig(valid)).toEqual(
			ok({
				icons: {
					heroicons: [],
					lucide: ['share'],
					material: [],
					phosphor: [],
					'simple-icons': [],
					tabler: [],
				},
				local: undefined,
				sprite: 'public/icons/sprite.svg',
				types: 'src/icons.gen.ts',
			}),
		)
	})

	it('reads one list per library', () => {
		const lists = {
			heroicons: ['trash-solid'],
			lucide: ['share'],
			material: ['10k', 'delete-outlined'],
			phosphor: ['trash-bold'],
			'simple-icons': ['github'],
			tabler: ['trash-filled'],
		}
		expect(iconsOf({ ...valid, ...lists })).toEqual(lists)
	})

	it('reads the local directory', () => {
		const config = parseConfig({ ...valid, local: 'src/icons' })
		expect(config.ok && config.value.local).toBe('src/icons')
	})

	it('sorts and dedupes icon names', () => {
		expect(iconsOf({ ...valid, lucide: ['trash', 'arrow-up', 'trash'] })?.lucide).toEqual(['arrow-up', 'trash'])
	})

	it.each([
		['the retired Radix collection', { ...valid, radix: ['trash'] }, 'local SVG'],
		['a non object', [], 'JSON object'],
		['a library list that is not an array', { ...valid, lucide: 'share' }, '"lucide"'],
		['a non string icon name', { ...valid, lucide: [1] }, '"lucide"'],
		['an icon name that is not kebab-case', { ...valid, phosphor: ['../secret'] }, '../secret'],
		['a local directory that is not a path', { ...valid, local: ['src/icons'] }, '"local"'],
		['an unknown key', { ...valid, phospor: ['trash'] }, 'phospor'],
		['a missing sprite path', { ...valid, sprite: undefined }, '"sprite"'],
		['an empty types path', { ...valid, types: '' }, '"types"'],
	])('rejects %s', (_label, raw, reason) => {
		const config = parseConfig(raw)
		expect(!config.ok && config.error).toContain(reason)
	})
})
