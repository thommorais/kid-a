import { join } from 'node:path'
import { paintWithTextColor, readVariant, type Source } from './source.ts'

const STYLES = ['outlined', 'round', 'sharp', 'two-tone']

const file = (name: string): string => `${name.replaceAll('-', '_')}.svg`

export const material: Source = {
	key: 'material',
	prefix: 'material',
	packageName: '@material-design-icons/svg',
	credit: 'Material Icons, Apache License 2.0',
	open: packageDir => async name =>
		paintWithTextColor(
			await readVariant(
				name,
				filled => join(packageDir, 'filled', file(filled)),
				Object.fromEntries(STYLES.map(style => [style, (base: string) => join(packageDir, style, file(base))])),
			),
		),
}
