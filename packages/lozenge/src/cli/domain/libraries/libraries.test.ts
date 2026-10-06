import { describe, expect, it } from 'vitest'
import { heroicons } from './heroicons.ts'
import { libraries } from './index.ts'
import { lucide } from './lucide.ts'
import { material } from './material.ts'
import { phosphor } from './phosphor.ts'
import { radix } from './radix.ts'
import { simpleIcons } from './simple-icons.ts'
import { tabler } from './tabler.ts'

describe('libraries', () => {
	it('gives every library its own key and prefix', () => {
		expect(new Set(libraries.map(library => library.key)).size).toBe(libraries.length)
		expect(new Set(libraries.map(library => library.prefix)).size).toBe(libraries.length)
	})
})

describe('lucide', () => {
	it('looks in the icons directory', () => {
		expect(lucide.candidates('trash')).toEqual(['icons/trash.svg'])
	})
})

describe('phosphor', () => {
	it('looks for the regular weight by default', () => {
		expect(phosphor.candidates('trash')).toEqual(['assets/regular/trash.svg'])
	})

	it.each(['bold', 'duotone', 'fill', 'light', 'thin'])('falls back to the %s weight named by the suffix', weight => {
		expect(phosphor.candidates(`trash-${weight}`)).toEqual([
			`assets/regular/trash-${weight}.svg`,
			`assets/${weight}/trash-${weight}.svg`,
		])
	})
})

describe('material', () => {
	it('looks for the filled style by default, under a snake_case file name', () => {
		expect(material.candidates('delete-forever')).toEqual(['filled/delete_forever.svg'])
	})

	it.each(['outlined', 'round', 'sharp', 'two-tone'])('falls back to the %s style named by the suffix', style => {
		expect(material.candidates(`delete-forever-${style}`)).toEqual([
			`filled/delete_forever_${style.replace('-', '_')}.svg`,
			`${style}/delete_forever.svg`,
		])
	})

	it('paints the icon with the text color', () => {
		expect(material.prepare('<svg viewBox="0 0 24 24"></svg>')).toBe(
			'<svg fill="currentColor" viewBox="0 0 24 24"></svg>',
		)
	})
})

describe('heroicons', () => {
	it('looks for the 24px outline by default', () => {
		expect(heroicons.candidates('trash')).toEqual(['24/outline/trash.svg'])
	})

	it.each([
		['solid', '24/solid/trash.svg'],
		['mini', '20/solid/trash.svg'],
		['micro', '16/solid/trash.svg'],
	])('falls back to the %s variant named by the suffix', (variant, path) => {
		expect(heroicons.candidates(`trash-${variant}`)).toEqual([`24/outline/trash-${variant}.svg`, path])
	})
})

describe('tabler', () => {
	it('looks for the outline by default', () => {
		expect(tabler.candidates('trash')).toEqual(['icons/outline/trash.svg'])
	})

	it('falls back to the filled variant named by the suffix', () => {
		expect(tabler.candidates('trash-filled')).toEqual(['icons/outline/trash-filled.svg', 'icons/filled/trash.svg'])
	})
})

describe('simple-icons', () => {
	it('looks for the slug under a snake_case file name', () => {
		expect(simpleIcons.candidates('hive-blockchain')).toEqual(['icons/hive_blockchain.svg'])
	})

	it('paints the brand with the text color and drops its title', () => {
		const svg = '<svg role="img" viewBox="0 0 24 24"><title>GitHub</title><path d="M0 0"/></svg>'
		expect(simpleIcons.prepare(svg)).toBe(
			'<svg fill="currentColor" role="img" viewBox="0 0 24 24"><path d="M0 0"/></svg>',
		)
	})
})

describe('radix', () => {
	it.each([
		['trash', 'TrashIcon'],
		['hamburger-menu', 'HamburgerMenuIcon'],
		['cross-1', 'Cross1Icon'],
	])('names the component of %s', (name, component) => {
		expect(radix.componentName(name)).toBe(component)
	})
})
