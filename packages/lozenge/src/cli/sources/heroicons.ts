import { join } from 'node:path'
import { readVariant, type Source } from './source.ts'

export const heroicons: Source = {
	key: 'heroicons',
	prefix: 'hero',
	packageName: 'heroicons',
	credit: 'Heroicons, MIT License',
	open: packageDir => name =>
		readVariant(name, outline => join(packageDir, '24', 'outline', `${outline}.svg`), {
			solid: base => join(packageDir, '24', 'solid', `${base}.svg`),
			mini: base => join(packageDir, '20', 'solid', `${base}.svg`),
			micro: base => join(packageDir, '16', 'solid', `${base}.svg`),
		}),
}
