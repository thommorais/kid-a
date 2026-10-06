import { join } from 'node:path'
import { readVariant, type Source } from './source.ts'

const WEIGHTS = ['bold', 'duotone', 'fill', 'light', 'thin']

export const phosphor: Source = {
	key: 'phosphor',
	prefix: 'ph',
	packageName: '@phosphor-icons/core',
	credit: 'Phosphor, MIT License',
	open: packageDir => name =>
		readVariant(
			name,
			regular => join(packageDir, 'assets', 'regular', `${regular}.svg`),
			Object.fromEntries(
				WEIGHTS.map(weight => [weight, (base: string) => join(packageDir, 'assets', weight, `${base}-${weight}.svg`)]),
			),
		),
}
