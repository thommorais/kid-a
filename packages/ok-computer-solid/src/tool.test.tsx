import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { createSignal, flush } from 'solid-js'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { CodeBlock, CopyButton, useCopyButton } from './code-block.jsx'
import { Confirmation } from './confirmation.jsx'
import { Tool, useTool, type ToolState } from './tool.jsx'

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
	const click = (element: HTMLElement) => {
		fireEvent.click(element)
		flush()
	}
	return { host, ui, click }
}

const settle = async () => {
	await Promise.resolve()
	await Promise.resolve()
	flush()
}

describe('CodeBlock', () => {
	it('renders code with hidden line numbers and the language', () => {
		const { host } = mount(() => (
			<CodeBlock.Root code={'const a = 1\nconst b = 2'} language='ts'>
				<CodeBlock.Header>
					<CodeBlock.Language />
				</CodeBlock.Header>
				<CodeBlock.Code />
			</CodeBlock.Root>
		))
		const root = host.querySelector('[data-slot="code-block"]')!
		expect(root.getAttribute('data-language')).toBe('ts')
		expect(host.querySelector('[data-slot="code-block-language"]')?.textContent).toBe('ts')
		const numbers = host.querySelectorAll('[data-slot="code-block-line-number"]')
		expect([...numbers].map(number => number.textContent)).toEqual(['1', '2'])
		expect(numbers[0]?.getAttribute('aria-hidden')).toBe('true')
		expect(host.querySelector('code')?.textContent).toBe('1const a = 1\n2const b = 2')
	})

	it('renders plain code without numbers and never as HTML', () => {
		const { host } = mount(() => (
			<CodeBlock.Root code='<img src=x>'>
				<CodeBlock.Code lineNumbers={false} />
			</CodeBlock.Root>
		))
		expect(host.querySelector('img')).toBeNull()
		expect(host.querySelector('code')?.textContent).toBe('<img src=x>')
	})

	it('copies the code and reports the result for two seconds', async () => {
		const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
		const Label = () => <>{useCopyButton().state.status}</>
		const { ui, click } = mount(() => (
			<CodeBlock.Root code='pnpm test'>
				<CodeBlock.Copy aria-label='Copy code'>
					<Label />
				</CodeBlock.Copy>
			</CodeBlock.Root>
		))
		const button = ui.getByRole('button', { name: 'Copy code' })
		expect(button.getAttribute('data-state')).toBe('idle')
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
		try {
			click(button)
			await settle()
			expect(writeText).toHaveBeenCalledWith('pnpm test')
			expect(button.getAttribute('data-state')).toBe('copied')
			expect(button.textContent).toBe('copied')
			vi.advanceTimersByTime(2000)
			flush()
			expect(button.getAttribute('data-state')).toBe('idle')
		} finally {
			vi.useRealTimers()
		}
	})

	it('reports a failed copy', async () => {
		const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
		const { ui, click } = mount(() => <CopyButton text='x'>Copy</CopyButton>)
		const button = ui.getByRole('button', { name: 'Copy' })
		click(button)
		await settle()
		expect(writeText).toHaveBeenCalledWith('x')
		expect(button.getAttribute('data-state')).toBe('failed')
		expect(button.getAttribute('aria-live')).toBe('polite')
	})
})

describe('Confirmation', () => {
	it('routes the approval id and labels the group with the question', () => {
		const onRespond = vi.fn()
		const { ui } = mount(() => (
			<Confirmation.Root approvalId='a' onRespond={onRespond}>
				<Confirmation.Question>Write the file?</Confirmation.Question>
				<Confirmation.Deny>Deny</Confirmation.Deny>
				<Confirmation.Approve>Approve</Confirmation.Approve>
			</Confirmation.Root>
		))
		expect(ui.getByRole('group', { name: 'Write the file?' })).toBeTruthy()
		fireEvent.click(ui.getByRole('button', { name: 'Deny' }))
		fireEvent.click(ui.getByRole('button', { name: 'Approve' }))
		expect(onRespond.mock.calls).toEqual([[{ id: 'a', approved: false }], [{ id: 'a', approved: true }]])
	})

	it('cannot respond without an approval id', () => {
		const { ui } = mount(() => (
			<Confirmation.Root onRespond={() => {}}>
				<Confirmation.Approve>Approve</Confirmation.Approve>
			</Confirmation.Root>
		))
		expect(ui.getByRole('button', { name: 'Approve' }).hasAttribute('disabled')).toBe(true)
	})
})

describe('Tool', () => {
	const statusFor = (state: ToolState, extra: { approved?: boolean; streaming?: boolean } = {}) => {
		const Status = () => <b>{useTool().state.status}</b>
		const { host } = mount(() => (
			<Tool.Root
				name='save'
				state={state}
				streaming={extra.streaming}
				approval={extra.approved === undefined ? undefined : { id: 'a', approved: extra.approved }}
			>
				<Status />
			</Tool.Root>
		))
		return host.querySelector('b')?.textContent
	}

	it('derives a trace status from the tool state', () => {
		expect(statusFor('input-streaming')).toBe('running')
		expect(statusFor('input-available', { streaming: false })).toBe('error')
		expect(statusFor('approval-requested', { streaming: false })).toBe('pending')
		expect(statusFor('output-available')).toBe('done')
		expect(statusFor('output-error')).toBe('error')
		expect(statusFor('output-denied')).toBe('denied')
		expect(statusFor('approval-responded', { approved: true })).toBe('running')
		expect(statusFor('approval-responded', { approved: false })).toBe('denied')
	})

	it('asks for approval only while the request is open', () => {
		const onRespond = vi.fn()
		const [state, setState] = createSignal<ToolState>('approval-requested')
		const { ui } = mount(() => (
			<Tool.Root name='save' state={state()} approval={{ id: 'a' }} onRespond={onRespond}>
				<Tool.Approval>
					<Confirmation.Approve>Approve</Confirmation.Approve>
				</Tool.Approval>
				<Tool.Trigger>save</Tool.Trigger>
			</Tool.Root>
		))
		fireEvent.click(ui.getByRole('button', { name: 'Approve' }))
		expect(onRespond).toHaveBeenCalledWith({ id: 'a', approved: true })
		expect(ui.getByRole('button', { name: 'save' }).getAttribute('data-tool-state')).toBe('approval-requested')
		setState('output-available')
		flush()
		expect(ui.queryByRole('button', { name: 'Approve' })).toBeNull()
		expect(ui.getByRole('button', { name: 'save' }).getAttribute('data-status')).toBe('done')
	})

	it('cannot approve without a response handler', () => {
		const { ui } = mount(() => (
			<Tool.Root name='save' state='approval-requested' approval={{ id: 'a' }}>
				<Tool.Approval>
					<Confirmation.Approve>Approve</Confirmation.Approve>
				</Tool.Approval>
			</Tool.Root>
		))
		expect(ui.getByRole('button', { name: 'Approve' }).hasAttribute('disabled')).toBe(true)
	})

	it('formats input, output and error as code', () => {
		const circular: Record<string, unknown> = {}
		circular.self = circular
		const { host } = mount(() => (
			<Tool.Root name='save' state='output-error' input={{ path: 'a' }} output={circular} errorText='Disk full'>
				<Tool.Input>
					<CodeBlock.Code lineNumbers={false} />
				</Tool.Input>
				<Tool.Output>
					<CodeBlock.Code lineNumbers={false} />
				</Tool.Output>
				<Tool.Error>
					<CodeBlock.Code lineNumbers={false} />
				</Tool.Error>
			</Tool.Root>
		))
		const blocks = [...host.querySelectorAll('[data-slot="code-block"]')]
		expect(blocks.map(block => block.getAttribute('data-tool-part'))).toEqual(['input', 'output', 'error'])
		expect(blocks.map(block => block.textContent)).toEqual([
			'{\n  "path": "a"\n}',
			'Unable to display value',
			'Disk full',
		])
	})

	it('leaves out parts that have no value', () => {
		const { host } = mount(() => (
			<Tool.Root name='save' state='input-streaming'>
				<Tool.Input>
					<CodeBlock.Code />
				</Tool.Input>
				<Tool.Output>
					<CodeBlock.Code />
				</Tool.Output>
				<Tool.Error>
					<CodeBlock.Code />
				</Tool.Error>
			</Tool.Root>
		))
		expect(host.querySelector('[data-slot="code-block"]')).toBeNull()
	})
})
