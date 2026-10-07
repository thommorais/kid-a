const LIBRARY_KEYS = ['heroicons', 'lucide', 'material', 'phosphor', 'radix', 'simple-icons', 'tabler'] as const

type LibraryKey = (typeof LIBRARY_KEYS)[number]

type LibraryIdentity = {
	key: LibraryKey
	name: string
	prefix: string
	packageName: string
	credit: string
}

type FileLibrary = LibraryIdentity & {
	kind: 'files'
	candidates: (name: string) => string[]
	prepare: (svg: string) => string
}

type CollectionLibrary = LibraryIdentity & {
	kind: 'collection'
	file: string
}

type Library = FileLibrary | CollectionLibrary

type VariantPaths = Record<string, (base: string) => string>

const variantCandidates = (
	name: string,
	defaultPath: (name: string) => string,
	variantPaths: VariantPaths,
): string[] => {
	const suffix = Object.keys(variantPaths).find(candidate => name.endsWith(`-${candidate}`))
	const variantPath = suffix === undefined ? undefined : variantPaths[suffix]
	if (suffix === undefined || variantPath === undefined) return [defaultPath(name)]
	return [defaultPath(name), variantPath(name.slice(0, -suffix.length - 1))]
}

const asIs = (svg: string): string => svg

const paintWithTextColor = (svg: string): string => svg.replace('<svg ', '<svg fill="currentColor" ')

const snakeCase = (name: string): string => name.replaceAll('-', '_')

export { asIs, LIBRARY_KEYS, paintWithTextColor, snakeCase, variantCandidates }
export type { CollectionLibrary, FileLibrary, Library, LibraryKey, VariantPaths }
