import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Config } from './config.ts'
import { generate, type Environment } from './generate.ts'
import type { Source } from './sources/source.ts'

const svg = '<svg viewBox="0 0 24 24"><path d="M0 0" /></svg>'

const source = (key: Source['key'], prefix: string, known: string[]): Source => ({
	key,
	prefix,
	packageName: `${key}-package`,
	credit: `${key} credit`,
	open: () => async name => (known.includes(name) ? svg : undefined),
})

const environment: Environment = {
	sources: [source('lucide', 'lucide', ['share', 'trash']), source('phosphor', 'ph', ['trash', 'trash-bold'])],
	locate: packageName => (packageName === 'phosphor-package' ? undefined : `/modules/${packageName}`),
}

let root: string
let config: (icons: Partial<Config['icons']>, local?: string) => Config

beforeEach(async () => {
	root = await mkdtemp(join(tmpdir(), 'lozenge-'))
	config = (icons, local) => ({
		root,
		icons: {
			heroicons: [],
			lucide: [],
			material: [],
			phosphor: [],
			radix: [],
			'simple-icons': [],
			tabler: [],
			...icons,
		},
		local,
		sprite: join(root, 'public', 'icons', 'sprite.svg'),
		types: join(root, 'src', 'icons.gen.ts'),
	})
})

afterEach(() => rm(root, { recursive: true, force: true }))

const installed: Environment = { ...environment, locate: packageName => `/modules/${packageName}` }

describe('generate', () => {
	it('writes the sprite and the types with every icon prefixed by its library', async () => {
		const target = config({ lucide: ['share', 'trash'], phosphor: ['trash', 'trash-bold'] })

		expect(await generate(target, installed)).toEqual({ icons: 4, spriteChanged: true, typesChanged: true })
		const sprite = await readFile(target.sprite, 'utf8')
		for (const id of ['lucide:share', 'lucide:trash', 'ph:trash', 'ph:trash-bold']) {
			expect(sprite).toContain(`id="${id}"`)
		}
		expect(await readFile(target.types, 'utf8')).toContain(`'lucide:share' | 'lucide:trash' | 'ph:trash'`)
	})

	it('credits only the libraries in use', async () => {
		const target = config({ lucide: ['share'] })
		await generate(target, installed)

		const sprite = await readFile(target.sprite, 'utf8')
		expect(sprite).toContain('lucide credit')
		expect(sprite).not.toContain('phosphor credit')
	})

	it('reports no change on a second run', async () => {
		const target = config({ lucide: ['share'] })
		await generate(target, installed)

		expect(await generate(target, installed)).toEqual({ icons: 1, spriteChanged: false, typesChanged: false })
	})

	it('drops an icon removed from the list', async () => {
		await generate(config({ lucide: ['share', 'trash'] }), installed)
		const target = config({ lucide: ['share'] })
		await generate(target, installed)

		expect(await readFile(target.sprite, 'utf8')).not.toContain('lucide:trash')
		expect(await readFile(target.types, 'utf8')).toContain(`iconName: 'lucide:share'\n`)
	})

	it('names every unknown icon and writes nothing', async () => {
		const target = config({ lucide: ['share', 'nope'], phosphor: ['missing'] })

		await expect(generate(target, installed)).rejects.toThrow('lucide:nope, ph:missing')
		await expect(readFile(target.sprite, 'utf8')).rejects.toThrow()
	})

	it('asks for the package of a library that is listed but not installed', async () => {
		await expect(generate(config({ phosphor: ['trash'] }), environment)).rejects.toThrow('phosphor-package')
	})

	it('does not need the package of a library with no icons listed', async () => {
		expect((await generate(config({ lucide: ['share'] }), environment)).icons).toBe(1)
	})

	it('adds every svg of the local directory', async () => {
		const local = join(root, 'icons')
		await mkdir(local)
		await writeFile(join(local, 'journ.svg'), svg)
		await writeFile(join(local, 'sat-symbol.svg'), svg)
		await writeFile(join(local, 'notes.md'), 'not an icon')
		const target = config({ lucide: ['share'] }, local)

		expect((await generate(target, installed)).icons).toBe(3)
		expect(await readFile(target.types, 'utf8')).toContain(`'lucide:share' | 'local:journ' | 'local:sat-symbol'`)
	})

	it('fails on a local file whose name is not kebab-case', async () => {
		const local = join(root, 'icons')
		await mkdir(local)
		await writeFile(join(local, 'Sat Symbol.svg'), svg)

		await expect(generate(config({}, local), installed)).rejects.toThrow('Sat Symbol.svg')
	})

	it('fails on a local directory that does not exist', async () => {
		const local = join(root, 'nowhere')

		await expect(generate(config({}, local), installed)).rejects.toThrow(local)
	})
})
