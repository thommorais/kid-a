import { asIs, variantCandidates, type FileLibrary, type VariantPaths } from '../library.ts'

const variantPaths: VariantPaths = {
	solid: base => `24/solid/${base}.svg`,
	mini: base => `20/solid/${base}.svg`,
	micro: base => `16/solid/${base}.svg`,
}

const heroicons: FileLibrary = {
	kind: 'files',
	key: 'heroicons',
	name: 'Heroicons',
	prefix: 'hero',
	packageName: 'heroicons',
	credit: 'Heroicons, MIT License',
	candidates: name => variantCandidates(name, outline => `24/outline/${outline}.svg`, variantPaths),
	prepare: asIs,
}

export { heroicons }
