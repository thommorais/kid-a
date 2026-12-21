import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import {
	Chat,
	Checkpoint,
	Context,
	FileTree,
	InlineCitation,
	Message,
	ModelSelector,
	PromptInput,
	Suggestions,
	Questionnaire,
} from './index.js'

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
			<Checkpoint label='Before edit' onRestore={restore} />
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
it('keeps newlines and IME composition, removes files and submits once on Enter', () => {
	const submit = vi.fn()
	const { ui, host, button, click } = mount(() => <PromptInput onSubmit={submit} />)
	const field = ui.getByRole('textbox') as HTMLTextAreaElement
	expect(button('Send').hasAttribute('disabled')).toBe(true)
	const file = new File(['x'], 'a.txt')
	fireEvent.change(host.querySelector('input')!, { target: { files: [file, new File([], 'b.txt')] } })
	flush()
	click('Remove b.txt')
	fireEvent.input(field, { target: { value: ' hello ' } })
	flush()
	fireEvent.keyDown(field, { key: 'Enter', shiftKey: true })
	fireEvent.keyDown(field, { key: 'Enter', isComposing: true })
	expect(submit).not.toHaveBeenCalled()
	fireEvent.keyDown(field, { key: 'Enter' })
	flush()
	expect(submit).toHaveBeenCalledWith({ text: 'hello', files: [file] })
	expect(field.value).toBe('')
	expect(button('Send').hasAttribute('disabled')).toBe(true)
})
it('forwards model, effort, stop and suggestion events', () => {
	const changed = vi.fn()
	const { ui, click } = mount(() => (
		<>
			<Suggestions prompts={['Review']} onSelect={changed} />
			<PromptInput streaming onStop={() => changed('stop')} onSubmit={vi.fn()}>
				<ModelSelector
					models={[
						{ label: 'A', value: 'a' },
						{ label: 'B', value: 'b' },
					]}
					model='a'
					effort='low'
					onEffortChange={changed}
					onModelChange={changed}
				/>
			</PromptInput>
		</>
	))
	fireEvent.change(ui.getByLabelText('Model'), { target: { value: 'b' } })
	fireEvent.change(ui.getByLabelText('Reasoning effort'), { target: { value: 'high' } })
	click('Stop')
	click('Review')
	expect(changed.mock.calls).toEqual([['b'], ['high'], ['stop'], ['Review']])
})
it('collects questionnaire choices by question ID', () => {
	const submit = vi.fn()
	const { ui, click } = mount(() => (
		<Questionnaire
			onSubmit={submit}
			questions={[{ id: 'format', question: 'Which format?', options: ['JSON', 'CSV'] }]}
		/>
	))
	fireEvent.click(ui.getByLabelText('CSV'))
	click('Submit')
	expect(submit).toHaveBeenCalledWith({ format: ['CSV'] })
})
