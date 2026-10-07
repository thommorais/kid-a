import { fail, ok, type Result } from './result.ts'

type Versions = Record<string, string>

type Manifest = {
	dependencies: Versions
	devDependencies: Versions
	peerDependencies: Versions
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value)

const versions = (value: unknown): Versions => (isRecord(value) ? (value as Versions) : {})

const parseManifest = (raw: unknown): Result<Manifest> =>
	isRecord(raw)
		? ok({
				dependencies: versions(raw.dependencies),
				devDependencies: versions(raw.devDependencies),
				peerDependencies: versions(raw.peerDependencies),
			})
		: fail('is not a package manifest')

const declaredPackages = (manifest: Manifest): string[] => [
	...Object.keys(manifest.dependencies),
	...Object.keys(manifest.devDependencies),
	...Object.keys(manifest.peerDependencies),
]

export { declaredPackages, parseManifest }
export type { Manifest }
