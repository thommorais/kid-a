import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { Chat, Checkpoint, Context, FileTree, InlineCitation, Message } from './index.js'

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
it('renders safe markdown with fenced code, message actions and restore', () => {
	const retry = vi.fn(),
		restore = vi.fn()
	const { host, click } = mount(() => (
		<Chat>
			<Message role='user' text='**plain**' />
			<Message
				role='assistant'
				onRetry={retry}
				text={'**parsed**\n\n~~~ts\nlet x=1\n~~~\n\n<script>alert(1)</script>'}
			/>
			<Checkpoint.Root onRestore={restore}>
				<Checkpoint.Label>Before edit</Checkpoint.Label>
				<Checkpoint.Restore>Restore</Checkpoint.Restore>
			</Checkpoint.Root>
		</Chat>
	))
	expect(host.querySelector('strong')?.textContent).toBe('parsed')
	expect(host.querySelector('.ok-bubble')?.textContent).toBe('**plain**')
	expect(host.querySelector('script')).toBeNull()
	expect(host.querySelector('[data-slot="ok-code"]')?.textContent).toContain('let x=1')
	click('Retry')
	click('Restore')
	expect(retry).toHaveBeenCalledOnce()
	expect(restore).toHaveBeenCalledOnce()
})
