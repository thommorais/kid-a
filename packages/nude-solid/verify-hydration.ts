import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Window } from 'happy-dom'
import { runInThisContext } from 'node:vm'

const window = new Window()

for (const key of [
	'window',
	'document',
	'Node',
	'Element',
	'HTMLElement',
	'Text',
	'Event',
	'MouseEvent',
	'HTMLInputElement',
	'HTMLDialogElement',
	'MutationObserver',
]) {
	Object.defineProperty(globalThis, key, {
		configurable: true,
		value: key === 'window' ? window : Reflect.get(window, key),
	})
}

const html = await readFile(new URL('./build/verify/server.html', import.meta.url), 'utf8')
window.document.body.innerHTML = html
for (const script of window.document.querySelectorAll('script')) runInThisContext(script.textContent)
const heading = window.document.querySelector('h1')
const checkbox = window.document.querySelector('input[type="checkbox"]')
assert.ok(checkbox instanceof window.HTMLInputElement)
const { mount } = await import(new URL('./build/verify/client/entry.js', import.meta.url).href)
const { flush } = await import('solid-js')
const dispose = mount(window.document.body)
flush()
assert.equal(window.document.querySelector('h1'), heading)
assert.equal(window.document.querySelector('input[type="checkbox"]'), checkbox)
checkbox.click()
flush()
assert.equal(checkbox.checked, true)
const security = window.document.querySelector('[role="tab"][aria-controls$="security"]')
assert.ok(security instanceof window.HTMLButtonElement)
security.click()
flush()
assert.equal(security.getAttribute('aria-selected'), 'true')
assert.equal(window.document.querySelector('[role="tabpanel"]:not([hidden])')?.textContent, 'Security settings')
dispose()
await window.happyDOM.close()
process.stdout.write('Hydration reused server nodes and retained reactive interactions.\n')
