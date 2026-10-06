import { describe, expect, it } from 'vitest'
import { heroicons } from './heroicons.ts'
import { locate } from './locate.ts'
import { lucide } from './lucide.ts'
import { material } from './material.ts'
import { phosphor } from './phosphor.ts'
import { radix } from './radix.ts'
import { simpleIcons } from './simple-icons.ts'
import type { Source } from './source.ts'
import { tabler } from './tabler.ts'

const projectDir = process.cwd()

async function read(source: Source, name: string): Promise<string | undefined> {
	const packageDir = locate(source.packageName, projectDir)
	if (!packageDir) throw new Error(`${source.packageName} is not installed`)
	const readIcon = await source.open(packageDir, projectDir)
	return readIcon(name)
}

describe('locate', () => {
	it('finds an installed package', () => {
		expect(locate('lucide-static', projectDir)).toMatch(/lucide-static$/)
	})

	it('returns nothing for a package that is not installed', () => {
		expect(locate('@journ/not-a-package', projectDir)).toBeUndefined()
	})
})

describe('lucide', () => {
	it('reads an icon by name', async () => {
		expect(await read(lucide, 'trash')).toContain('<svg')
	})

	it('returns nothing for an unknown name', async () => {
		expect(await read(lucide, 'not-an-icon')).toBeUndefined()
	})
})

describe('phosphor', () => {
	it('reads the regular weight by default', async () => {
		expect(await read(phosphor, 'trash')).toContain('<svg')
	})

	it.each(['bold', 'duotone', 'fill', 'light', 'thin'])('reads the %s weight from the name suffix', async weight => {
		const icon = await read(phosphor, `trash-${weight}`)
		expect(icon).toContain('<svg')
		expect(icon).not.toBe(await read(phosphor, 'trash'))
	})

	it('returns nothing for an unknown name', async () => {
		expect(await read(phosphor, 'not-an-icon')).toBeUndefined()
		expect(await read(phosphor, 'not-an-icon-bold')).toBeUndefined()
	})
})

describe('material', () => {
	it('reads the filled style by default and paints it with the text color', async () => {
		expect(await read(material, 'delete')).toContain('<svg fill="currentColor"')
	})

	it('reads multi word and numeric names', async () => {
		expect(await read(material, 'delete-forever')).toContain('<svg')
		expect(await read(material, '10k')).toContain('<svg')
	})

	it.each(['outlined', 'round', 'sharp', 'two-tone'])('reads the %s style from the name suffix', async style => {
		const icon = await read(material, `delete-${style}`)
		expect(icon).toContain('<svg')
		expect(icon).not.toBe(await read(material, 'delete'))
	})

	it('prefers a filled icon whose own name ends like a style', async () => {
		expect(await read(material, 'insert-chart-outlined')).toContain('<svg')
	})

	it('returns nothing for an unknown name', async () => {
		expect(await read(material, 'not-an-icon')).toBeUndefined()
	})
})

describe('radix', () => {
	it('renders the component of the given name', async () => {
		const icon = await read(radix, 'trash')
		expect(icon).toContain('<svg')
		expect(icon).toContain('viewBox="0 0 15 15"')
	})

	it('reads multi word and numbered names', async () => {
		expect(await read(radix, 'hamburger-menu')).toContain('<svg')
		expect(await read(radix, 'cross-1')).toContain('<svg')
	})

	it('returns nothing for an unknown name', async () => {
		expect(await read(radix, 'not-an-icon')).toBeUndefined()
	})
})

describe('heroicons', () => {
	it('reads the 24px outline by default', async () => {
		const icon = await read(heroicons, 'trash')
		expect(icon).toContain('viewBox="0 0 24 24"')
		expect(icon).toContain('stroke="currentColor"')
	})

	it.each([
		['solid', '0 0 24 24'],
		['mini', '0 0 20 20'],
		['micro', '0 0 16 16'],
	])('reads the %s variant from the name suffix', async (variant, viewBox) => {
		const icon = await read(heroicons, `trash-${variant}`)
		expect(icon).toContain(`viewBox="${viewBox}"`)
		expect(icon).toContain('fill="currentColor"')
	})

	it('returns nothing for an unknown name', async () => {
		expect(await read(heroicons, 'not-an-icon')).toBeUndefined()
	})
})

describe('tabler', () => {
	it('reads the outline by default', async () => {
		expect(await read(tabler, 'trash')).toContain('icons-tabler-outline')
	})

	it('reads the filled variant from the name suffix', async () => {
		expect(await read(tabler, 'trash-filled')).toContain('icons-tabler-filled')
	})

	it('returns nothing for an unknown name', async () => {
		expect(await read(tabler, 'not-an-icon')).toBeUndefined()
		expect(await read(tabler, 'not-an-icon-filled')).toBeUndefined()
	})
})

describe('simple-icons', () => {
	it('reads a brand, painted with the text color and without its title', async () => {
		const icon = await read(simpleIcons, 'github')
		expect(icon).toContain('<svg fill="currentColor"')
		expect(icon).not.toContain('<title>')
	})

	it('reads a multi word slug', async () => {
		expect(await read(simpleIcons, 'hive-blockchain')).toContain('<svg')
	})

	it('returns nothing for an unknown name', async () => {
		expect(await read(simpleIcons, 'not-a-brand')).toBeUndefined()
	})
})
