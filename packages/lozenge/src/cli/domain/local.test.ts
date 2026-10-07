import { describe, expect, it } from 'vitest'
import { localFiles } from './local.ts'
import { ok } from './result.ts'

describe('localFiles', () => {
	it('keeps the svg files, sorted, each under a local id', () => {
		expect(localFiles(['sat-symbol.svg', 'notes.md', 'journ.svg'])).toEqual(
			ok([
				{ id: 'local:journ', file: 'journ.svg' },
				{ id: 'local:sat-symbol', file: 'sat-symbol.svg' },
			]),
		)
	})

	it('fails on a file whose name is not kebab-case', () => {
		const files = localFiles(['journ.svg', 'Sat Symbol.svg'])
		expect(!files.ok && files.error).toContain('Sat Symbol.svg')
	})
})
