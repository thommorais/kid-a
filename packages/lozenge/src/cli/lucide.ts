import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import type { SourceIcon } from './sprite.ts'

export function lucideIconsDir(): string {
	const require = createRequire(import.meta.url)
	return join(dirname(require.resolve('lucide-static/package.json')), 'icons')
}

async function readIcon(name: string, dir: string): Promise<SourceIcon | undefined> {
	try {
		return { name, svg: await readFile(join(dir, `${name}.svg`), 'utf8') }
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined
		throw error
	}
}

export async function readIcons(names: string[], dir: string): Promise<SourceIcon[]> {
	const icons = await Promise.all(names.map(name => readIcon(name, dir)))
	const unknown = names.filter((_name, index) => !icons[index])
	if (unknown.length > 0) throw new Error(`Unknown lucide icons: ${unknown.join(', ')}`)
	return icons.filter(icon => icon !== undefined)
}
