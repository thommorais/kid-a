import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { Context, FileTree, InlineCitation } from './index.js'

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	const ui = within(host)
	const button = (name: string | RegExp) => ui.getByRole('button', { name })
	const click = (name: string | RegExp) => {
		fireEvent.click(button(name))
		flush()
	}
	return { host, ui, button, click }
}

it('dismisses inline details with Escape and caps context use', () => {
	const { host, button, click } = mount(() => (
		<>
			<Context used={120} limit={100} />
			<InlineCitation url='https://example.org' title='Example' />
		</>
	))
	click('example.org')
	expect(button('example.org').getAttribute('aria-expanded')).toBe('true')
	fireEvent.keyDown(document, { key: 'Escape' })
	flush()
	expect(button('example.org').getAttribute('aria-expanded')).toBe('false')
	click('100% context')
	expect(host.querySelector('progress')?.value).toBe(100)
})
it('selects nested files and preserves full paths', () => {
	const selected = vi.fn()
	const { click } = mount(() => (
		<FileTree defaultOpen={false} onSelect={selected} files={[{ path: 'src', children: [{ path: 'src/index.ts' }] }]} />
	))
	click(/src/)
	click('index.ts')
	expect(selected).toHaveBeenCalledWith('src/index.ts')
})
