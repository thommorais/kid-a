import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { generate } from './generate.ts'

const svg = '<svg viewBox="0 0 24 24"><path d="M0 0" /></svg>'

let root: string
let iconsDir: string
let sprite: string
let types: string

beforeEach(async () => {
	root = await mkdtemp(join(tmpdir(), 'lozenge-'))
	iconsDir = join(root, 'icons')
	sprite = join(root, 'public', 'icons', 'sprite.svg')
	types = join(root, 'src', 'icons.gen.ts')
	await mkdir(iconsDir)
	await Promise.all(['share', 'trash', 'power'].map(name => writeFile(join(iconsDir, `${name}.svg`), svg)))
})

afterEach(() => rm(root, { recursive: true, force: true }))

describe('generate', () => {
	it('writes the sprite and the types for the listed icons only', async () => {
		const result = await generate({ lucide: ['share', 'trash'], sprite, types }, iconsDir)

		expect(result).toEqual({ icons: 2, spriteChanged: true, typesChanged: true })
		const written = await readFile(sprite, 'utf8')
		expect(written).toContain('id="share"')
		expect(written).toContain('id="trash"')
		expect(written).not.toContain('id="power"')
		expect(await readFile(types, 'utf8')).toContain(`iconName: 'share' | 'trash'`)
	})

	it('reports no change on a second run', async () => {
		const config = { lucide: ['share'], sprite, types }
		await generate(config, iconsDir)

		expect(await generate(config, iconsDir)).toEqual({ icons: 1, spriteChanged: false, typesChanged: false })
	})

	it('drops an icon removed from the list', async () => {
		await generate({ lucide: ['share', 'trash'], sprite, types }, iconsDir)
		await generate({ lucide: ['share'], sprite, types }, iconsDir)

		expect(await readFile(sprite, 'utf8')).not.toContain('id="trash"')
		expect(await readFile(types, 'utf8')).toContain(`iconName: 'share'\n`)
	})

	it('names every unknown icon and writes nothing', async () => {
		const config = { lucide: ['share', 'nope', 'missing'], sprite, types }

		await expect(generate(config, iconsDir)).rejects.toThrow('nope, missing')
		await expect(readFile(sprite, 'utf8')).rejects.toThrow()
	})
})
