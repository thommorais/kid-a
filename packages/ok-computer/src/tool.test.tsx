import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CodeBlock, CopyButton, useCopyButton } from './code-block'
import { Confirmation } from './confirmation'
import { Tool, type ToolState } from './tool'

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })
const blocks = (container: HTMLElement) => [...container.querySelectorAll('[data-slot="code-block"]')]

describe('CodeBlock', () => {
	it('renders code with hidden line numbers and the language', () => {
		const { container } = render(
			<CodeBlock.Root code={'const a = 1\nconst b = 2'} language='ts'>
				<CodeBlock.Header>
					<CodeBlock.Language />
				</CodeBlock.Header>
				<CodeBlock.Code />
			</CodeBlock.Root>,
		)
		expect(blocks(container)[0]?.getAttribute('data-language')).toBe('ts')
		expect(container.querySelector('[data-slot="code-block-language"]')?.textContent).toBe('ts')
		const numbers = [...container.querySelectorAll('[data-slot="code-block-line-number"]')]
		expect(numbers.map(number => number.textContent)).toEqual(['1', '2'])
		expect(numbers[0]?.getAttribute('aria-hidden')).toBe('true')
		expect(container.querySelector('code')?.textContent).toBe('1const a = 1\n2const b = 2')
	})

	it('renders plain code without numbers and never as HTML', () => {
		const { container } = render(
			<CodeBlock.Root code='<img src=x>'>
				<CodeBlock.Code lineNumbers={false} />
			</CodeBlock.Root>,
		)
		expect(container.querySelector('img')).toBeNull()
		expect(container.querySelector('code')?.textContent).toBe('<img src=x>')
	})

	it('copies the code and reports the result for two seconds', async () => {
		vi.useFakeTimers()
		try {
			const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
			const Label = () => <>{useCopyButton().state.status}</>
			render(
				<CodeBlock.Root code='pnpm test'>
					<CodeBlock.Copy aria-label='Copy code'>
						<Label />
					</CodeBlock.Copy>
				</CodeBlock.Root>,
			)
			expect(button('Copy code').getAttribute('data-state')).toBe('idle')
			await act(async () => void fireEvent.click(button('Copy code')))
			expect(writeText).toHaveBeenCalledWith('pnpm test')
			expect(button('Copy code').getAttribute('data-state')).toBe('copied')
			expect(button('Copy code').textContent).toBe('copied')
			act(() => void vi.advanceTimersByTime(2000))
			expect(button('Copy code').getAttribute('data-state')).toBe('idle')
		} finally {
			vi.useRealTimers()
		}
	})

	it('reports a failed copy', async () => {
		vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
		render(<CopyButton text='x'>Copy</CopyButton>)
		await act(async () => void fireEvent.click(button('Copy')))
		expect(button('Copy').getAttribute('data-state')).toBe('failed')
		expect(button('Copy').getAttribute('aria-live')).toBe('polite')
	})
})

describe('Confirmation', () => {
	it('routes the approval id and labels the group with the question', () => {
		const onRespond = vi.fn()
		render(
			<Confirmation.Root approvalId='a' onRespond={onRespond}>
				<Confirmation.Question>Write the file?</Confirmation.Question>
				<Confirmation.Deny>Deny</Confirmation.Deny>
				<Confirmation.Approve>Approve</Confirmation.Approve>
			</Confirmation.Root>,
		)
		expect(screen.getByRole('group', { name: 'Write the file?' })).toBeTruthy()
		fireEvent.click(button('Deny'))
		fireEvent.click(button('Approve'))
		expect(onRespond.mock.calls).toEqual([[{ id: 'a', approved: false }], [{ id: 'a', approved: true }]])
	})

	it('cannot respond without an approval id', () => {
		render(
			<Confirmation.Root onRespond={() => {}}>
				<Confirmation.Approve>Approve</Confirmation.Approve>
			</Confirmation.Root>,
		)
		expect(button('Approve').disabled).toBe(true)
	})
})

describe('Tool', () => {
	const save = (state: ToolState, onRespond?: () => void) => (
		<Tool.Root name='save' state={state} approval={{ id: 'a' }} onRespond={onRespond}>
			<Tool.Approval>
				<Confirmation.Approve>Approve</Confirmation.Approve>
			</Tool.Approval>
			<Tool.Trigger>save</Tool.Trigger>
		</Tool.Root>
	)

	it('asks for approval only while the request is open', () => {
		const onRespond = vi.fn()
		const { rerender } = render(save('approval-requested', onRespond))
		fireEvent.click(button('Approve'))
		expect(onRespond).toHaveBeenCalledWith({ id: 'a', approved: true })
		expect(button('save').getAttribute('data-tool-state')).toBe('approval-requested')
		expect(button('save').getAttribute('data-status')).toBe('pending')
		rerender(save('output-available', onRespond))
		expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull()
		expect(button('save').getAttribute('data-status')).toBe('done')
	})

	it('cannot approve without a response handler', () => {
		render(save('approval-requested'))
		expect(button('Approve').disabled).toBe(true)
	})

	it('shows input, output and error as code', () => {
		const { container } = render(
			<Tool.Root name='save' state='output-error' input={{ path: 'a' }} output='partial' errorText='Disk full'>
				<Tool.Input>
					<CodeBlock.Code lineNumbers={false} />
				</Tool.Input>
				<Tool.Output>
					<CodeBlock.Code lineNumbers={false} />
				</Tool.Output>
				<Tool.Error>
					<CodeBlock.Code lineNumbers={false} />
				</Tool.Error>
			</Tool.Root>,
		)
		expect(blocks(container).map(block => [block.getAttribute('data-tool-part'), block.textContent])).toEqual([
			['input', '{\n  "path": "a"\n}'],
			['output', 'partial'],
			['error', 'Disk full'],
		])
	})

	it('leaves out parts that have no value', () => {
		const { container } = render(
			<Tool.Root name='save' state='input-streaming'>
				<Tool.Input />
				<Tool.Output />
				<Tool.Error />
			</Tool.Root>,
		)
		expect(blocks(container)).toHaveLength(0)
	})
})
