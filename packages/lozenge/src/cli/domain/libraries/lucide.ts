import { asIs, type FileLibrary } from '../library.ts'

const lucide: FileLibrary = {
	kind: 'files',
	key: 'lucide',
	prefix: 'lucide',
	packageName: 'lucide-static',
	credit: 'Lucide, ISC License',
	candidates: name => [`icons/${name}.svg`],
	prepare: asIs,
}

export { lucide }
