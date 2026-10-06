import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ICON_NAME } from '../config.ts'
import type { SourceIcon } from '../sprite.ts'

const EXTENSION = '.svg'

async function svgFiles(dir: string): Promise<string[]> {
	try {
		return (await readdir(dir)).filter(file => file.endsWith(EXTENSION)).sort()
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw new Error(`"local" directory not found: ${dir}`)
		throw error
	}
}

export async function readLocalIcons(dir: string): Promise<SourceIcon[]> {
	const files = await svgFiles(dir)
	const invalid = files.filter(file => !ICON_NAME.test(file.slice(0, -EXTENSION.length)))
	if (invalid.length > 0) {
		throw new Error(`"local" file names must be kebab-case, found ${invalid.join(', ')} in ${dir}`)
	}
	return Promise.all(
		files.map(async file => ({
			name: `local:${file.slice(0, -EXTENSION.length)}`,
			svg: await readFile(join(dir, file), 'utf8'),
		})),
	)
}
