import { readFile } from 'node:fs/promises'
import type { SourceKey } from '../config.ts'

export type ReadIcon = (name: string) => Promise<string | undefined>

export type Source = {
	key: SourceKey
	prefix: string
	packageName: string
	credit: string
	open: (packageDir: string, projectDir: string) => ReadIcon | Promise<ReadIcon>
}

export async function readSvg(path: string): Promise<string | undefined> {
	try {
		return await readFile(path, 'utf8')
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined
		throw error
	}
}

/**
 * Reads `name` as a default icon first, so an icon whose own name ends like a variant is never
 * mistaken for one. Only then is a known suffix split off and the variant file read.
 */
export async function readVariant(
	name: string,
	defaultPath: (name: string) => string,
	variantPaths: Record<string, (base: string) => string>,
): Promise<string | undefined> {
	const icon = await readSvg(defaultPath(name))
	if (icon) return icon
	const suffix = Object.keys(variantPaths).find(candidate => name.endsWith(`-${candidate}`))
	const variantPath = suffix && variantPaths[suffix]
	return variantPath ? readSvg(variantPath(name.slice(0, -suffix.length - 1))) : undefined
}

/** For files that carry no fill, which would stay black instead of taking the text color. */
export function paintWithTextColor(svg: string | undefined): string | undefined {
	return svg?.replace('<svg ', '<svg fill="currentColor" ')
}
