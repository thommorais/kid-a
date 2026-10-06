import { join } from 'node:path'
import { readVariant, type Source } from './source.ts'

export const tabler: Source = {
	key: 'tabler',
	prefix: 'tabler',
	packageName: '@tabler/icons',
	credit: 'Tabler Icons, MIT License',
	open: packageDir => name =>
		readVariant(name, outline => join(packageDir, 'icons', 'outline', `${outline}.svg`), {
			filled: base => join(packageDir, 'icons', 'filled', `${base}.svg`),
		}),
}
