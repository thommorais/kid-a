import { asIs, variantCandidates, type FileLibrary, type VariantPaths } from '../library.ts'

const WEIGHTS = ['bold', 'duotone', 'fill', 'light', 'thin']

const weightPaths: VariantPaths = Object.fromEntries(
	WEIGHTS.map(weight => [weight, (base: string) => `assets/${weight}/${base}-${weight}.svg`]),
)

const phosphor: FileLibrary = {
	kind: 'files',
	key: 'phosphor',
	name: 'Phosphor',
	prefix: 'ph',
	packageName: '@phosphor-icons/core',
	credit: 'Phosphor, MIT License',
	candidates: name => variantCandidates(name, regular => `assets/regular/${regular}.svg`, weightPaths),
	prepare: asIs,
}

export { phosphor }
