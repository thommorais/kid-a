import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { createSignal, flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import {
	ChainOfThought,
	Chat,
	Checkpoint,
	Confirmation,
	Context,
	FileTree,
	InlineCitation,
	Message,
	ModelSelector,
	Plan,
	PromptInput,
	Queue,
	Sources,
	StackTrace,
	Subagent,
	Suggestions,
	Task,
	Terminal,
	TestResults,
	Tool,
	Questionnaire,
	type ToolState,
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

it('keeps nested disclosures mounted while summarizing a completed task', () => {
	const [running, setRunning] = createSignal(true)
	const { button, click } = mount(() => (
		<ChainOfThought summary='Steps' defaultOpen>
			<Task title='Search' status={running() ? 'running' : 'done'}>
				<Subagent name='reader' status='done'>
					<Terminal command='ls' output='src' exitCode={0} />
				</Subagent>
			</Task>
		</ChainOfThought>
	))
	click(/Ran reader/)
	click('Steps')
	click('Steps')
	expect(button(/Ran reader/).getAttribute('aria-expanded')).toBe('true')
	expect(button(/Ran ls/)).toBeDefined()
	setRunning(false)
	flush()
	expect(button(/Search/).getAttribute('aria-expanded')).toBe('false')
})
it('counts plan steps and separates pending work from completed todos', () => {
	const [done, setDone] = createSignal(false)
	const { button, host } = mount(() => (
		<>
			<Plan title='Build' steps={[{ title: 'Test', status: done() ? 'done' : 'running' }]} />
			<Queue streaming todos={[{ title: 'Update docs', status: done() ? 'completed' : 'in_progress' }]} />
		</>
	))
	expect(button(/Build/).textContent).toContain('0 of 1 done')
	expect(host.querySelectorAll('[data-status=running]')).toHaveLength(2)
	setDone(true)
	flush()
	expect(button(/Build/).textContent).toContain('1 of 1 done')
	expect(button(/Completed/).textContent).toContain('1')
	expect(host.querySelectorAll('[data-status=running]')).toHaveLength(0)
})
it('routes approval IDs and displays denied, failed and successful tools', () => {
	const respond = vi.fn()
	const [state, setState] = createSignal<ToolState>('approval-requested')
	const { click, host, button } = mount(() => (
		<Tool name='save' approval={{ id: 'a' }} state={state()} input={{ path: 'a' }} onRespond={respond} output={0} />
	))
	click('Approve')
	expect(respond).toHaveBeenCalledWith({ id: 'a', approved: true })
	setState('output-denied')
	flush()
	expect(button(/Denied save/)).toBeDefined()
	setState('output-error')
	flush()
	expect(button(/Failed to run save/)).toBeDefined()
	setState('output-available')
	flush()
	click(/Ran save/)
	expect(host.querySelectorAll('pre')[1]?.textContent).toContain('0')
})
it('offers explicit denial and refuses to approve a missing request ID', () => {
	const respond = vi.fn()
	const { ui } = mount(() => (
		<>
			<Confirmation question='Write?' id='a' onRespond={respond} />
			<Tool name='other' state='approval-requested' onRespond={respond} />
		</>
	))
	fireEvent.click(ui.getAllByRole('button', { name: 'Deny' })[0]!)
	expect(respond).toHaveBeenCalledWith({ id: 'a', approved: false })
	expect(ui.getAllByRole('button', { name: 'Approve' })[1]?.hasAttribute('disabled')).toBe(true)
})
it('renders streamed output, errors and failed suites as plain text', () => {
	const [code, setCode] = createSignal<number>()
	const { button, host, click } = mount(() => (
		<>
			<Terminal command='check' output='<img src=x>' exitCode={code()} />
			<StackTrace error={'Oops\napp.ts:3\nnode_modules/pkg:1'} defaultOpen />
			<TestResults
				defaultOpen
				suites={[
					{
						name: 'api.ts',
						tests: [
							{ name: 'connect', status: 'failed', error: 'Timeout' },
							{ name: 'read', status: 'skipped' },
						],
					},
				]}
			/>
		</>
	))
	expect(button(/Running check/).getAttribute('aria-expanded')).toBe('true')
	expect(button(/api.ts/).getAttribute('aria-expanded')).toBe('true')
	expect(host.textContent).toContain('Timeout')
	expect(host.querySelector('img')).toBeNull()
	click(/Framework frames/)
	setCode(2)
	flush()
	expect(button(/exited with code 2/)).toBeDefined()
})
it('deduplicates sources, filters unsafe links and dismisses inline details with Escape', () => {
	const { host, button, click } = mount(() => (
		<>
			<Context used={120} limit={100} />
			<InlineCitation url='https://example.org' title='Example' />
			<Sources
				defaultOpen
				sources={[{ url: 'javascript:alert(1)' }, { url: 'https://example.org' }, { url: 'https://example.org' }]}
			/>
		</>
	))
	expect(button(/Used 1 source/)).toBeDefined()
	expect(host.querySelector('a[href^="javascript"]')).toBeNull()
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
