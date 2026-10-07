import { asIs, variantCandidates, type FileLibrary, type VariantPaths } from '../library.ts'

const variantPaths: VariantPaths = {
	filled: base => `icons/filled/${base}.svg`,
}

const tabler: FileLibrary = {
	kind: 'files',
	key: 'tabler',
	name: 'Tabler',
	prefix: 'tabler',
	packageName: '@tabler/icons',
	credit: 'Tabler Icons, MIT License',
	candidates: name => variantCandidates(name, outline => `icons/outline/${outline}.svg`, variantPaths),
	prepare: asIs,
}

export { tabler }
