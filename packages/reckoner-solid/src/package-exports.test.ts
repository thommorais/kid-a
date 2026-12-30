import { expect, it } from 'vitest'
import manifest from '../package.json' with { type: 'json' }
import { createArtComponent } from './create-art-component.jsx'

it('exports createArtComponent so apps can wrap their own art', () => {
	expect(manifest.exports['./create-art-component' as keyof typeof manifest.exports]).toEqual({
		'@journ/source': './src/create-art-component.tsx',
		types: './dist/create-art-component.d.ts',
		solid: './dist/create-art-component.js',
		default: './dist/create-art-component.js',
	})
	expect(createArtComponent).toBeTypeOf('function')
})
