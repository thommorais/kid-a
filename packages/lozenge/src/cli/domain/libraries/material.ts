import { paintWithTextColor, snakeCase, variantCandidates, type FileLibrary, type VariantPaths } from '../library.ts'

const STYLES = ['outlined', 'round', 'sharp', 'two-tone']

const stylePaths: VariantPaths = Object.fromEntries(
	STYLES.map(style => [style, (base: string) => `${style}/${snakeCase(base)}.svg`]),
)

const material: FileLibrary = {
	kind: 'files',
	key: 'material',
	name: 'Material Icons',
	prefix: 'material',
	packageName: '@material-design-icons/svg',
	credit: 'Material Icons, Apache License 2.0',
	candidates: name => variantCandidates(name, filled => `filled/${snakeCase(filled)}.svg`, stylePaths),
	prepare: paintWithTextColor,
}

export { material }
