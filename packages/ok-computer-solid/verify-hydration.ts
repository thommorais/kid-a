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
	'requestAnimationFrame',
	'cancelAnimationFrame',
	'HTMLTextAreaElement',
]) {
	Object.defineProperty(globalThis, key, {
		configurable: true,
		value: key === 'window' ? window : Reflect.get(window, key),
	})
}

const html = await readFile(new URL('./build/verify/server.html', import.meta.url), 'utf8')
window.document.body.innerHTML = html
for (const script of window.document.querySelectorAll('script')) runInThisContext(script.textContent)
const field = window.document.querySelector('textarea')
const trigger = window.document.querySelector('[data-slot="collapsible-trigger"]')
assert.ok(field instanceof window.HTMLTextAreaElement)
assert.ok(trigger instanceof window.HTMLButtonElement)
const { mount } = await import(new URL('./build/verify/client/entry.js', import.meta.url).href)
const { flush } = await import('solid-js')
const dispose = mount(window.document.body)
flush()
assert.equal(window.document.querySelector('textarea'), field)
assert.equal(window.document.querySelector('[data-slot="collapsible-trigger"]'), trigger)
trigger.click()
flush()
assert.equal(trigger.getAttribute('aria-expanded'), 'true')
field.value = 'Looks good'
field.dispatchEvent(new window.Event('input', { bubbles: true }))
flush()
window.document.querySelector('form')?.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
flush()
assert.match(window.document.body.textContent, /Looks good/)
assert.equal(field.value, '')
dispose()
await window.happyDOM.close()
process.stdout.write('Hydration reused server nodes and retained reactive interactions.\n')
