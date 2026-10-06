import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import type { Config } from './config.ts'
import { readIcons } from './lucide.ts'
import { buildSprite } from './sprite.ts'
import { buildTypesFile } from './types-file.ts'

export type GenerateResult = {
	icons: number
	spriteChanged: boolean
	typesChanged: boolean
}

async function writeIfChanged(path: string, content: string): Promise<boolean> {
	const current = await readFile(path, 'utf8').catch(() => undefined)
	if (current === content) return false
	await mkdir(dirname(path), { recursive: true })
	await writeFile(path, content, 'utf8')
	return true
}

export async function generate(config: Config, iconsDir: string): Promise<GenerateResult> {
	const icons = await readIcons(config.lucide, iconsDir)
	const sprite = buildSprite(icons)
	const types = buildTypesFile(config.lucide)

	return {
		icons: icons.length,
		spriteChanged: await writeIfChanged(config.sprite, sprite),
		typesChanged: await writeIfChanged(config.types, types),
	}
}
