import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import type { Config } from './config.ts'
import { readLocalIcons } from './sources/local.ts'
import type { Source } from './sources/source.ts'
import { buildSprite, type SourceIcon } from './sprite.ts'
import { buildTypesFile } from './types-file.ts'

export type Environment = {
	sources: Source[]
	locate: (packageName: string, projectDir: string) => string | undefined
}

export type GenerateResult = {
	icons: number
	spriteChanged: boolean
	typesChanged: boolean
}

type Collected = {
	icons: SourceIcon[]
	unknown: string[]
}

async function writeIfChanged(path: string, content: string): Promise<boolean> {
	const current = await readFile(path, 'utf8').catch(() => undefined)
	if (current === content) return false
	await mkdir(dirname(path), { recursive: true })
	await writeFile(path, content, 'utf8')
	return true
}

async function collect(source: Source, names: string[], config: Config, environment: Environment): Promise<Collected> {
	const packageDir = environment.locate(source.packageName, config.root)
	if (!packageDir) {
		throw new Error(`"${source.key}" icons need ${source.packageName} installed, add it as a dev dependency`)
	}
	const readIcon = await source.open(packageDir, config.root)
	const svgs = await Promise.all(names.map(readIcon))
	const collected: Collected = { icons: [], unknown: [] }
	for (const [index, svg] of svgs.entries()) {
		const id = `${source.prefix}:${names[index]}`
		if (svg) collected.icons.push({ name: id, svg })
		else collected.unknown.push(id)
	}
	return collected
}

export async function generate(config: Config, environment: Environment): Promise<GenerateResult> {
	const used = environment.sources.filter(source => config.icons[source.key].length > 0)
	const collected = await Promise.all(
		used.map(source => collect(source, config.icons[source.key], config, environment)),
	)

	const unknown = collected.flatMap(({ unknown }) => unknown)
	if (unknown.length > 0) throw new Error(`Unknown icons: ${unknown.join(', ')}`)

	const local = config.local ? await readLocalIcons(config.local) : []
	const icons = [...collected.flatMap(({ icons }) => icons), ...local]
	const sprite = buildSprite(
		icons,
		used.map(source => source.credit),
	)
	const types = buildTypesFile(icons.map(icon => icon.name))

	return {
		icons: icons.length,
		spriteChanged: await writeIfChanged(config.sprite, sprite),
		typesChanged: await writeIfChanged(config.types, types),
	}
}
