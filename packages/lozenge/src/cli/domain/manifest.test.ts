import { describe, expect, it } from 'vitest'
import { declaredPackages, parseManifest } from './manifest.ts'
import { ok } from './result.ts'

describe('parseManifest', () => {
	it('rejects what is not a package manifest', () => {
		expect(parseManifest([])).toMatchObject({ ok: false })
	})

	it('accepts a manifest without dependencies', () => {
		expect(parseManifest({ name: 'app' })).toEqual(ok({ dependencies: {}, devDependencies: {}, peerDependencies: {} }))
	})
})

describe('declaredPackages', () => {
	it('lists the packages of every dependency field', () => {
		const manifest = parseManifest({
			dependencies: { react: '^19.0.0' },
			devDependencies: { 'lucide-static': '^1.0.0' },
			peerDependencies: { 'react-dom': '^19.0.0' },
		})

		expect(manifest.ok && declaredPackages(manifest.value)).toEqual(['react', 'lucide-static', 'react-dom'])
	})
})
