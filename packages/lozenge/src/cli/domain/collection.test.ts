import { describe, expect, it } from 'vitest'
import { collectionIcon, parseCollection } from './collection.ts'

const raw = {
	prefix: 'fixture-icons',
	width: 15,
	height: 15,
	icons: {
		trash: { body: '<path d="M0 0"/>' },
		wide: { body: '<path d="M1 1"/>', width: 30 },
		'dot-filled': { body: '<circle r="1"/>' },
	},
	aliases: {
		'dot-solid': { parent: 'dot-filled' },
		'dot-alias': { parent: 'dot-solid' },
		orphan: { parent: 'nowhere' },
		loop: { parent: 'loop' },
	},
}

const iconOf = (name: string, source: unknown = raw): string | undefined => {
	const collection = parseCollection(source)
	if (!collection.ok) throw new Error(collection.error)
	return collectionIcon(collection.value, name)
}

describe('parseCollection', () => {
	it.each([
		['a non object', []],
		['a collection without icons', { width: 15 }],
		['an icon without a body', { icons: { trash: {} } }],
	])('rejects %s', (_label, source) => {
		expect(parseCollection(source)).toMatchObject({ ok: false })
	})
})

describe('collectionIcon', () => {
	it('wraps the body in an svg sized by the collection', () => {
		expect(iconOf('trash')).toBe('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 15"><path d="M0 0"/></svg>')
	})

	it('lets an icon override the collection size', () => {
		expect(iconOf('wide')).toContain('viewBox="0 0 30 15"')
	})

	it('falls back to 16 when the collection gives no size', () => {
		expect(iconOf('trash', { icons: raw.icons })).toContain('viewBox="0 0 16 16"')
	})

	it('follows an alias, through other aliases, to its icon', () => {
		expect(iconOf('dot-solid')).toContain('<circle r="1"/>')
		expect(iconOf('dot-alias')).toContain('<circle r="1"/>')
	})

	it('answers undefined for an unknown name, an orphan alias or an alias loop', () => {
		expect(iconOf('nope')).toBeUndefined()
		expect(iconOf('orphan')).toBeUndefined()
		expect(iconOf('loop')).toBeUndefined()
	})
})
