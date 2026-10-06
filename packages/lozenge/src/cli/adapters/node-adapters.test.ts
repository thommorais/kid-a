import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { generate } from '../application/generate.ts'
import type { Project } from '../domain/config.ts'
import { libraries } from '../domain/libraries/index.ts'
import { nodeFileSystem } from './node-file-system.ts'
import { locateNodePackage } from './node-package-locator.ts'
import { openReactComponents } from './react-component-renderer.ts'

const projectDirectory = process.cwd()

let root: string

beforeEach(async () => {
	root = await mkdtemp(join(tmpdir(), 'lozenge-'))
})

afterEach(() => rm(root, { recursive: true, force: true }))

describe('nodeFileSystem', () => {
	it('writes into directories that do not exist yet and reads back', async () => {
		const path = join(root, 'public', 'icons', 'sprite.svg')
		await nodeFileSystem.writeText(path, '<svg />')

		expect(await nodeFileSystem.readText(path)).toBe('<svg />')
		expect(await nodeFileSystem.listFiles(join(root, 'public', 'icons'))).toEqual(['sprite.svg'])
	})

	it('answers undefined for a missing file or directory', async () => {
		expect(await nodeFileSystem.readText(join(root, 'nope.svg'))).toBeUndefined()
		expect(await nodeFileSystem.listFiles(join(root, 'nope'))).toBeUndefined()
	})
})

describe('locateNodePackage', () => {
	it('finds an installed package', () => {
		expect(locateNodePackage('lucide-static', projectDirectory)).toMatch(/lucide-static$/)
	})

	it('answers undefined for a package that is not installed', () => {
		expect(locateNodePackage('@journ/not-a-package', projectDirectory)).toBeUndefined()
	})
})

describe('openReactComponents', () => {
	it('renders an exported component to svg markup', () => {
		const packageDirectory = locateNodePackage('@radix-ui/react-icons', projectDirectory) ?? ''
		const render = openReactComponents(packageDirectory, projectDirectory)

		expect(render.ok && render.value('TrashIcon')).toContain('viewBox="0 0 15 15"')
		expect(render.ok && render.value('NotAnIcon')).toBeUndefined()
	})

	it('fails when the package cannot be loaded', () => {
		expect(openReactComponents(join(root, 'nowhere'), projectDirectory)).toMatchObject({ ok: false })
	})
})

describe('the installed icon libraries', () => {
	it('hold every default and variant icon where the libraries say they are', async () => {
		const project: Project = {
			root: projectDirectory,
			icons: {
				heroicons: ['trash', 'trash-micro', 'trash-mini', 'trash-solid'],
				lucide: ['trash'],
				material: [
					'10k',
					'delete',
					'delete-forever',
					'delete-outlined',
					'delete-round',
					'delete-sharp',
					'delete-two-tone',
					'insert-chart-outlined',
				],
				phosphor: ['trash', 'trash-bold', 'trash-duotone', 'trash-fill', 'trash-light', 'trash-thin'],
				radix: ['cross-1', 'hamburger-menu', 'trash'],
				'simple-icons': ['github', 'hive-blockchain'],
				tabler: ['trash', 'trash-filled'],
			},
			local: undefined,
			sprite: join(root, 'sprite.svg'),
			types: join(root, 'icons.gen.ts'),
		}

		const result = await generate({
			fileSystem: nodeFileSystem,
			locatePackage: locateNodePackage,
			openComponents: openReactComponents,
			libraries,
		})(project)

		expect(result).toEqual({ ok: true, value: { icons: 26, spriteChanged: true, typesChanged: true } })
	})
})
