import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { generate } from '../application/generate.ts'
import type { Project } from '../domain/config.ts'
import { libraries } from '../domain/libraries/index.ts'
import { STARTER_ICONS } from '../domain/starter.ts'
import { nodeFileSystem } from './node-file-system.ts'
import { locateNodePackage } from './node-package-locator.ts'

const projectDirectory = process.cwd()

const inTemporaryDirectory = (run: (root: string) => Promise<void>) => async (): Promise<void> => {
	const root = await mkdtemp(join(tmpdir(), 'lozenge-'))
	try {
		await run(root)
	} finally {
		await rm(root, { recursive: true, force: true })
	}
}

describe('nodeFileSystem', () => {
	it(
		'writes into directories that do not exist yet and reads back',
		inTemporaryDirectory(async root => {
			const path = join(root, 'public', 'icons', 'sprite.svg')
			await nodeFileSystem.writeText(path, '<svg />')

			expect(await nodeFileSystem.readText(path)).toBe('<svg />')
			expect(await nodeFileSystem.listFiles(join(root, 'public', 'icons'))).toEqual(['sprite.svg'])
		}),
	)

	it(
		'answers undefined for a missing file or directory',
		inTemporaryDirectory(async root => {
			expect(await nodeFileSystem.readText(join(root, 'nope.svg'))).toBeUndefined()
			expect(await nodeFileSystem.listFiles(join(root, 'nope'))).toBeUndefined()
		}),
	)
})

describe('locateNodePackage', () => {
	it('finds an installed package', () => {
		expect(locateNodePackage('lucide-static', projectDirectory)).toMatch(/lucide-static$/)
	})

	it('answers undefined for a package that is not installed', () => {
		expect(locateNodePackage('@journ/not-a-package', projectDirectory)).toBeUndefined()
	})
})

describe('the installed icon libraries', () => {
	it(
		'hold every default and variant icon where the libraries say they are',
		inTemporaryDirectory(async root => {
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
					radix: ['cross-1', 'dot-solid', 'hamburger-menu', 'trash'],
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
				libraries,
			})(project)

			expect(result).toEqual({ ok: true, value: { icons: 27, spriteChanged: true, typesChanged: true } })
		}),
	)

	it(
		'hold every starter icon the wizard writes',
		inTemporaryDirectory(async root => {
			const result = await generate({ fileSystem: nodeFileSystem, locatePackage: locateNodePackage, libraries })({
				root: projectDirectory,
				icons: STARTER_ICONS,
				local: undefined,
				sprite: join(root, 'sprite.svg'),
				types: join(root, 'icons.gen.ts'),
			})

			expect(result).toMatchObject({ ok: true })
		}),
	)
})
