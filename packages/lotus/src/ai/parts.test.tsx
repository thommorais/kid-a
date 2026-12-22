import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Chat } from './chat'
import { Context } from './context'
import { FileTree } from './file-tree'
import { PromptInput } from './prompt-input'

vi.mock('animejs', () => ({ animate: vi.fn() }))

describe('styled AI parts', () => {
	it('says what the default context percent measures', () => {
		render(
			<Context.Root used={21} limit={100}>
				<Context.Trigger />
			</Context.Root>,
		)
		expect(screen.getByRole('button', { name: '21% context used' }).textContent).toBe('21%')
	})

	it('names the context trigger from custom children', () => {
		render(
			<Context.Root used={21} limit={100}>
				<Context.Trigger>21k tokens</Context.Trigger>
			</Context.Root>,
		)
		expect(screen.getByRole('button', { name: '21k tokens' })).toBeTruthy()
	})

	it('names icon buttons unless they hold their own text', () => {
		render(
			<PromptInput.Root defaultValue='Hi' onSubmit={() => {}}>
				<PromptInput.Attach />
				<PromptInput.Submit>Ask</PromptInput.Submit>
			</PromptInput.Root>,
		)
		expect(screen.getByRole('button', { name: 'Attach files' }).textContent).toBe('+')
		expect(screen.getByRole('button', { name: 'Ask' })).toBeTruthy()
	})

	it('announces a running reply, with a default or custom label', () => {
		const { container, rerender } = render(<Chat.Pending />)
		expect(container.querySelector('[data-slot="trace-status"]')?.textContent).toBe('running')
		expect(screen.getByText('Thinking…')).toBeTruthy()
		rerender(<Chat.Pending>Searching the docs</Chat.Pending>)
		expect(screen.getByText('Searching the docs')).toBeTruthy()
		expect(screen.queryByText('Thinking…')).toBeNull()
	})

	it('draws nested nodes with their status', () => {
		const onSelect = vi.fn()
		render(
			<FileTree.Root onSelect={onSelect}>
				<FileTree.Nodes nodes={[{ path: 'src', children: [{ path: 'src/a.ts', status: 'added' }] }]} />
			</FileTree.Root>,
		)
		fireEvent.click(screen.getByRole('button', { name: /a\.ts/ }))
		expect(onSelect).toHaveBeenCalledWith('src/a.ts')
		expect(screen.getByText('added')).toBeTruthy()
	})
})
