import { join } from 'node:path'
import { readSvg, type Source } from './source.ts'

export const lucide: Source = {
	key: 'lucide',
	prefix: 'lucide',
	packageName: 'lucide-static',
	credit: 'Lucide, ISC License',
	open: packageDir => name => readSvg(join(packageDir, 'icons', `${name}.svg`)),
}
