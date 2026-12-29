import { describe, expect, it } from 'vitest'
import type { Project } from '../domain/config.ts'
import type { CollectionLibrary, FileLibrary } from '../domain/library.ts'
import { fail, ok } from '../domain/result.ts'
import { memoryFileSystem } from '../testing/memory-file-system.ts'
import { generate, type Ports } from './generate.ts'

const svg = '<svg viewBox="0 0 24 24"><path d="M0 0" /></svg>'

const lucide: FileLibrary = {
	kind: 'files',
	key: 'lucide',
	name: 'lucide name',
	prefix: 'lucide',
	packageName: 'lucide-package',
	credit: 'lucide credit',
	candidates: name => [`icons/${name}.svg`],
	prepare: icon => icon,
}

const phosphor: FileLibrary = {
	kind: 'files',
	key: 'phosphor',
	name: 'phosphor name',
	prefix: 'ph',
	packageName: 'phosphor-package',
	credit: 'phosphor credit',
	candidates: name => [`regular/${name}.svg`, `bold/${name}.svg`],
	prepare: icon => icon.replace('<svg ', '<svg data-prepared '),
}

const fixture: CollectionLibrary = {
	kind: 'collection',
	key: 'tabler',
	name: 'fixture name',
	prefix: 'fixture',
	packageName: 'fixture-package',
	credit: 'fixture credit',
	file: 'icons.json',
}

const installed = {
	'/modules/lucide-package/icons/share.svg': svg,
	'/modules/lucide-package/icons/trash.svg': svg,
	'/modules/phosphor-package/regular/trash.svg': svg,
	'/modules/phosphor-package/bold/trash-bold.svg': svg,
	'/modules/fixture-package/icons.json': JSON.stringify({
		width: 15,
		height: 15,
		icons: { trash: { body: '<path d="M1 1"/>' } },
	}),
}

const project = (icons: Partial<Project['icons']>, local?: string): Project => ({
	root: '/app',
	icons: { heroicons: [], lucide: [], material: [], phosphor: [], 'simple-icons': [], tabler: [], ...icons },
	local,
	sprite: '/app/public/sprite.svg',
	types: '/app/src/icons.gen.ts',
})

const setup = (files: Record<string, string> = {}, overrides: Partial<Ports> = {}) => {
	const memory = memoryFileSystem({ ...installed, ...files })
	const ports: Ports = {
		fileSystem: memory.fileSystem,
		locatePackage: packageName => `/modules/${packageName}`,
		libraries: [lucide, phosphor, fixture],
		...overrides,
	}
	return {
		run: generate(ports),
		sprite: () => memory.read('/app/public/sprite.svg') ?? '',
		types: () => memory.read('/app/src/icons.gen.ts') ?? '',
	}
}

describe('generate', () => {
	it('writes the sprite and the types with every icon prefixed by its library', async () => {
		const { run, sprite, types } = setup()

		const result = await run(project({ lucide: ['share', 'trash'], phosphor: ['trash'] }))

		expect(result).toEqual(ok({ icons: 3, spriteChanged: true, typesChanged: true }))
		expect(sprite()).toContain('id="lucide:share"')
		expect(sprite()).toContain('id="lucide:trash"')
		expect(sprite()).toContain('id="ph:trash"')
		expect(types()).toContain(`'lucide:share' | 'lucide:trash' | 'ph:trash'`)
	})

	it('reads the first candidate path that exists and prepares it', async () => {
		const { run, sprite } = setup()

		await run(project({ phosphor: ['trash-bold'] }))

		expect(sprite()).toContain('id="ph:trash-bold"')
		expect(sprite()).toContain('data-prepared')
	})

	it('reads the icons of a collection library out of its file', async () => {
		const { run, sprite } = setup()

		await run(project({ tabler: ['trash'] }))

		expect(sprite()).toContain('id="fixture:trash"')
		expect(sprite()).toContain('viewBox="0 0 15 15"')
		expect(sprite()).toContain('<path d="M1 1"')
	})

	it.each([
		['is not valid JSON', '{'],
		['is not a collection', '{"width":15}'],
	])('fails when the collection file %s, naming the file', async (_label, content) => {
		const { run } = setup({ '/modules/fixture-package/icons.json': content })

		const result = await run(project({ tabler: ['trash'] }))

		expect(!result.ok && result.error).toContain('/modules/fixture-package/icons.json')
	})

	it('credits only the libraries in use', async () => {
		const { run, sprite } = setup()

		await run(project({ lucide: ['share'] }))

		expect(sprite()).toContain('lucide credit')
		expect(sprite()).not.toContain('phosphor credit')
	})

	it('reports no change on a second run', async () => {
		const { run } = setup()
		await run(project({ lucide: ['share'] }))

		expect(await run(project({ lucide: ['share'] }))).toEqual(
			ok({ icons: 1, spriteChanged: false, typesChanged: false }),
		)
	})

	it('drops an icon removed from the list', async () => {
		const { run, sprite, types } = setup()
		await run(project({ lucide: ['share', 'trash'] }))

		await run(project({ lucide: ['share'] }))

		expect(sprite()).not.toContain('lucide:trash')
		expect(types()).toContain(`iconName: 'lucide:share'\n`)
	})

	it('names every unknown icon and writes nothing', async () => {
		const { run, sprite } = setup()

		const result = await run(project({ lucide: ['share', 'nope'], phosphor: ['missing'], tabler: ['gone'] }))

		expect(result).toEqual(fail('Unknown icons: lucide:nope, ph:missing, fixture:gone'))
		expect(sprite()).toBe('')
	})

	it('asks for the package of a library that is listed but not installed', async () => {
		const { run } = setup({}, { locatePackage: () => undefined })

		const result = await run(project({ phosphor: ['trash'] }))

		expect(!result.ok && result.error).toContain('phosphor-package')
	})

	it('does not need the package of a library with no icons listed', async () => {
		const { run } = setup(
			{},
			{ locatePackage: packageName => (packageName === 'lucide-package' ? '/modules/lucide-package' : undefined) },
		)

		expect(await run(project({ lucide: ['share'] }))).toMatchObject({ ok: true })
	})

	it('adds every svg of the local directory', async () => {
		const { run, types } = setup({
			'/app/icons/journ.svg': svg,
			'/app/icons/sat-symbol.svg': svg,
			'/app/icons/notes.md': 'not an icon',
		})

		const result = await run(project({ lucide: ['share'] }, '/app/icons'))

		expect(result).toMatchObject({ ok: true, value: { icons: 3 } })
		expect(types()).toContain(`'lucide:share' | 'local:journ' | 'local:sat-symbol'`)
	})

	it('fails on a local file whose name is not kebab-case, naming the directory', async () => {
		const { run } = setup({ '/app/icons/Sat Symbol.svg': svg })

		const result = await run(project({}, '/app/icons'))

		expect(!result.ok && result.error).toContain('Sat Symbol.svg')
		expect(!result.ok && result.error).toContain('/app/icons')
	})

	it('fails on a local directory that does not exist', async () => {
		const { run } = setup()

		const result = await run(project({}, '/app/nowhere'))

		expect(!result.ok && result.error).toContain('/app/nowhere')
	})

	it('fails on an icon that holds no svg element', async () => {
		const { run } = setup({ '/app/icons/broken.svg': '<div></div>' })

		const result = await run(project({}, '/app/icons'))

		expect(!result.ok && result.error).toContain('local:broken')
	})
})
