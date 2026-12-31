import assert from 'node:assert/strict'
import { test } from 'node:test'
import { splitParts } from './solid-parts.ts'

test('compound parts and module helpers keep separate public names', async () => {
	const result = splitParts(
		'toast.jsx',
		`
		const Root = () => 'root'
		const show = () => 'show'
		const part = name => () => name
		const Toast = { Root, Title: part('title'), Provider: Root, show }
		export { Toast, show as toast }
	`,
	)
	assert(result.implementation && result.parts)
	const url = (text: string) => 'data:text/javascript;base64,' + Buffer.from(text).toString('base64')
	const impl = url(result.implementation)
	const parts = url(result.parts.replace('./toast.impl.jsx', impl))
	const entry = url(result.entry.replace('./toast.parts.js', parts).replace('./toast.impl.jsx', impl))
	const api = await import(entry)
	assert.deepEqual(Object.keys(api), ['Toast', 'toast'])
	assert.deepEqual(Object.keys(api.Toast), ['Provider', 'Root', 'Title', 'show'])
	assert.equal(api.Toast.Root, api.Toast.Provider)
	assert.equal(api.Toast.Title(), 'title')
	assert.equal(api.Toast.show, api.toast)
})

test('unrelated objects and calls are left alone', () => {
	const source = 'const Options = { value: read() }; export { Options };'
	assert.deepEqual(splitParts('options.jsx', source), { entry: source })
})

test('unknown part keys fail the build instead of silently dropping members', () => {
	const source = 'const Card = { Root, ...extra }; export { Card };'
	assert.throws(() => splitParts('card.jsx', source), /explicit part names/)
})
