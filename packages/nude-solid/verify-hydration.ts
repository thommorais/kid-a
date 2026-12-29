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
const march15 = window.document.querySelector('[aria-label="Friday, March 15, 2024"]')
assert.ok(march15 instanceof window.HTMLButtonElement)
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
const expenses = window.document.querySelector('[data-slot="chat-demo-rail-item"][aria-checked="false"]')
assert.ok(expenses instanceof window.HTMLButtonElement)
expenses.click()
flush()
assert.equal(expenses.getAttribute('aria-checked'), 'true')
const businessEmail = window.document.querySelector('[data-slot="form-control"]')
assert.ok(businessEmail instanceof window.HTMLInputElement)
businessEmail.value = 'hello@example.com'
businessEmail.dispatchEvent(new window.Event('input', { bubbles: true }))
flush()
assert.equal(businessEmail.value, 'hello@example.com')
assert.equal(window.document.querySelector('[aria-label="Friday, March 15, 2024"]'), march15)
assert.equal(window.document.querySelectorAll('[data-slot="calendar-day"]').length, 42)
march15.click()
flush()
assert.equal(march15.getAttribute('aria-pressed'), 'true')
assert.equal(window.document.querySelector('[data-slot="date-picker-value"]')?.getAttribute('data-placeholder'), 'true')
dispose()
await window.happyDOM.close()
process.stdout.write('Hydration reused server nodes and retained reactive interactions.\n')
