import assert from 'node:assert/strict'
import { readFile, stat, writeFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { pathToFileURL } from 'node:url'
import solid from '@solidjs/vite-plugin'
import { build } from 'vite'

const manifest = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8'))

for (const [name, entry] of Object.entries(manifest.exports)) {
	if (typeof entry === 'string') continue
	if (name.endsWith('.css')) {
		await stat(new URL((entry as { default: string }).default, import.meta.url))
		continue
	}
	const paths = entry as { types: string; solid: string; default: string }
	await Promise.all([paths.types, paths.solid, paths.default].map(path => stat(new URL(path, import.meta.url))))
	assert.equal(paths.solid, paths.default, `JSX output missing for ${name}`)
}

// Compile a minimal consumer separately so the full example cannot hide retained siblings.
await build({
	configFile: false,
	plugins: [solid({ ssr: true })],
	build: {
		outDir: 'build/verify/parts',
		lib: { entry: 'fixtures/tree-shaking.tsx', formats: ['es'], fileName: 'entry' },
		rolldownOptions: { external: ['solid-js', '@solidjs/web'] },
	},
})
const parts = await readFile(new URL('./build/verify/parts/entry.js', import.meta.url), 'utf8')
assert.match(parts, /card/)
assert.match(parts, /-title/)
assert.match(parts, /message/)
assert.doesNotMatch(parts, /card-footer|card-icon|showModal|message-content|markdown-tree|remark-parse/)

await build({
	configFile: false,
	plugins: [solid({ ssr: true })],
	build: {
		outDir: 'build/verify/client',
		lib: { entry: 'fixtures/client.tsx', formats: ['es'], fileName: 'entry', cssFileName: 'consumer' },
		rolldownOptions: { external: ['solid-js', '@solidjs/web'] },
	},
})

await build({
	configFile: false,
	plugins: [solid({ ssr: true })],
	build: {
		outDir: 'build/verify/server',
		ssr: 'fixtures/server.tsx',
		rolldownOptions: {
			external: ['solid-js', '@solidjs/web'],
			output: { entryFileNames: 'entry.mjs' },
		},
	},
})

const css = await readFile(new URL('./build/verify/client/consumer.css', import.meta.url), 'utf8')
assert.match(css, /--color-bloom-coral/)
assert.match(css, /\.rounded-bloom/)
assert.match(css, /@keyframes bloom-solid-reveal/)

const entry = pathToFileURL(`${process.cwd()}/build/verify/server/entry.mjs`)
const { render } = await import(entry.href)
const html = await render()
assert.match(html, /Bloom Solid package verification/)
assert.match(html, /role="tablist"/)
assert.match(html, /type="checkbox"/)
assert.match(html, /data-slot="dialog-content"/)
for (const slot of [
	'chart',
	'form',
	'submit-button',
	'combobox-dropdown-trigger',
	'plan-cards',
	'chat-demo-rail',
	'phone-mock',
])
	assert.match(html, new RegExp(`data-slot="${slot}"`))
assert.doesNotMatch(html, /\[object Object\]|react/)
await writeFile(new URL('./build/verify/server.html', import.meta.url), html)
const hydration = await promisify(execFile)(process.execPath, ['--conditions=browser', 'verify-hydration.ts'])
process.stdout.write(hydration.stdout)
assert.doesNotMatch(hydration.stderr, /\[(?:STRICT_|REACTIVE_|HYDRATION_|UNCOMMITTED_)/)
process.stdout.write('Package exports, browser compilation, and server rendering passed.\n')
