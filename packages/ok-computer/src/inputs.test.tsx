import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Attachment } from './attachment'
import { Checkpoint } from './checkpoint'
import { ModelSelector } from './model-selector'
import { PromptInput, usePromptInput } from './prompt-input'
import { Questionnaire, type Question } from './questionnaire'
import { Suggestions } from './suggestion'

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })
const field = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Message' })

const Files = () => {
	const { state, actions } = usePromptInput()
	return state.files.map((file, index) => (
		<Attachment.Root key={file.name} name={file.name} size={file.size} onRemove={() => actions.removeFile(index)}>
			<Attachment.Name />
			<Attachment.Remove>×</Attachment.Remove>
		</Attachment.Root>
	))
}

describe('PromptInput', () => {
	it('keeps newlines and IME composition, removes files and submits once on Enter', () => {
		const submit = vi.fn()
		const { container } = render(
			<PromptInput.Root onSubmit={submit}>
				<Files />
				<PromptInput.Textarea />
				<PromptInput.Attach>Attach</PromptInput.Attach>
				<PromptInput.Submit>Send</PromptInput.Submit>
			</PromptInput.Root>,
		)
		expect(button('Send').disabled).toBe(true)
		const file = new File(['x'], 'a.txt')
		fireEvent.change(container.querySelector('input[type=file]')!, {
			target: { files: [file, new File([], 'b.txt')] },
		})
		fireEvent.click(button('Remove b.txt'))
		fireEvent.change(field(), { target: { value: ' hello ' } })
		fireEvent.keyDown(field(), { key: 'Enter', shiftKey: true })
		fireEvent.keyDown(field(), { key: 'Enter', isComposing: true })
		fireEvent.keyDown(field(), { key: 'Enter', keyCode: 229 })
		expect(submit).not.toHaveBeenCalled()
		fireEvent.keyDown(field(), { key: 'Enter' })
		expect(submit).toHaveBeenCalledOnce()
		expect(submit).toHaveBeenCalledWith({ text: 'hello', files: [file] })
		expect(field().value).toBe('')
		expect(button('Send').disabled).toBe(true)
		expect(container.querySelector('[data-slot="attachment"]')).toBeNull()
	})

	it('opens the file picker from the attach button', () => {
		const { container } = render(
			<PromptInput.Root onSubmit={() => {}}>
				<PromptInput.Attach accept='image/*'>Attach</PromptInput.Attach>
			</PromptInput.Root>,
		)
		const picker = container.querySelector<HTMLInputElement>('input[type=file]')!
		const open = vi.spyOn(picker, 'click')
		fireEvent.click(button('Attach'))
		expect(open).toHaveBeenCalledOnce()
		expect(picker.accept).toBe('image/*')
		expect(picker.hidden).toBe(true)
	})

	it('blocks sending while streaming and stops on request', () => {
		const onStop = vi.fn()
		const submit = vi.fn()
		const input = (streaming: boolean) => (
			<PromptInput.Root streaming={streaming} onStop={onStop} onSubmit={submit} defaultValue='Hi'>
				<PromptInput.Textarea />
				<PromptInput.Stop>Stop</PromptInput.Stop>
				<PromptInput.Submit>Send</PromptInput.Submit>
			</PromptInput.Root>
		)
		const { container, rerender } = render(input(true))
		expect(container.querySelector('form')?.hasAttribute('data-streaming')).toBe(true)
		expect(button('Send').disabled).toBe(true)
		fireEvent.keyDown(field(), { key: 'Enter' })
		expect(submit).not.toHaveBeenCalled()
		fireEvent.click(button('Stop'))
		expect(onStop).toHaveBeenCalledOnce()
		rerender(input(false))
		expect(button('Send').disabled).toBe(false)
	})

	it('follows a controlled value', () => {
		const Controlled = () => {
			const [value, setValue] = useState('draft')
			return (
				<PromptInput.Root value={value} onValueChange={next => setValue(next.toUpperCase())} onSubmit={() => {}}>
					<PromptInput.Textarea />
				</PromptInput.Root>
			)
		}
		render(<Controlled />)
		expect(field().value).toBe('draft')
		fireEvent.change(field(), { target: { value: 'draft 2' } })
		expect(field().value).toBe('DRAFT 2')
	})
})

describe('Attachment', () => {
	it('links only safe URLs and shows the size', () => {
		const { container } = render(
			<>
				<Attachment.Root name='a.png' url='https://example.org/a.png' size={2048}>
					<Attachment.Name />
					<Attachment.Size />
				</Attachment.Root>
				<Attachment.Root name='b.png' url='javascript:alert(1)'>
					<Attachment.Name />
					<Attachment.Size />
					<Attachment.Remove />
				</Attachment.Root>
			</>,
		)
		expect(screen.getByRole('link', { name: 'a.png' }).getAttribute('download')).toBe('a.png')
		expect([...container.querySelectorAll('[data-slot="attachment-size"]')].map(size => size.textContent)).toEqual([
			'2 KB',
		])
		expect(screen.queryByRole('link', { name: 'b.png' })).toBeNull()
		expect(screen.getByText('b.png')).toBeTruthy()
		expect(screen.queryByRole('button')).toBeNull()
	})
})

describe('Suggestions, ModelSelector and Checkpoint', () => {
	it('forwards suggestion, model, effort and restore events', () => {
		const changed = vi.fn()
		render(
			<>
				<Suggestions.Root onSelect={changed}>
					<Suggestions.Item prompt='Review' />
					<Suggestions.Item prompt='Explain'>Explain it</Suggestions.Item>
				</Suggestions.Root>
				<ModelSelector.Root>
					<ModelSelector.Select
						aria-label='Model'
						options={[
							{ label: 'A', value: 'a' },
							{ label: 'B', value: 'b' },
						]}
						value='a'
						onValueChange={changed}
					/>
					<ModelSelector.Select aria-label='Reasoning effort' value='low' onValueChange={changed} />
				</ModelSelector.Root>
				<Checkpoint.Root onRestore={() => changed('restore')}>
					<Checkpoint.Label>Before edit</Checkpoint.Label>
					<Checkpoint.Restore>Restore</Checkpoint.Restore>
				</Checkpoint.Root>
			</>,
		)
		const effort = screen.getByLabelText<HTMLSelectElement>('Reasoning effort')
		expect(effort.value).toBe('low')
		expect(effort.options).toHaveLength(3)
		fireEvent.change(screen.getByLabelText('Model'), { target: { value: 'b' } })
		fireEvent.change(effort, { target: { value: 'high' } })
		fireEvent.click(button('Review'))
		fireEvent.click(button('Explain it'))
		fireEvent.click(button('Restore'))
		expect(changed.mock.calls).toEqual([['b'], ['high'], ['Review'], ['Explain'], ['restore']])
	})

	it('disables suggestions and restore together', () => {
		render(
			<>
				<Suggestions.Root disabled onSelect={() => {}}>
					<Suggestions.Item prompt='Review' />
				</Suggestions.Root>
				<Checkpoint.Root disabled onRestore={() => {}}>
					<Checkpoint.Restore>Restore</Checkpoint.Restore>
				</Checkpoint.Root>
			</>,
		)
		expect(button('Review').disabled).toBe(true)
		expect(button('Restore').disabled).toBe(true)
	})
})

describe('Questionnaire', () => {
	it('collects choices by question id', () => {
		const submit = vi.fn()
		const questions: Question[] = [
			{ id: 'format', question: 'Which format?', options: ['JSON', 'CSV'] },
			{ id: 'extras', question: 'Include?', options: ['Logs', 'Diff'], multiple: true },
		]
		render(
			<Questionnaire.Root questions={questions} onSubmit={submit}>
				{questions.map(question => (
					<Questionnaire.Question key={question.id} question={question}>
						<Questionnaire.Legend />
						{question.options.map(option => (
							<Questionnaire.Option key={option} option={option} />
						))}
					</Questionnaire.Question>
				))}
				<Questionnaire.Submit>Submit</Questionnaire.Submit>
			</Questionnaire.Root>,
		)
		expect(screen.getByRole('group', { name: 'Which format?' })).toBeTruthy()
		expect(screen.getByLabelText<HTMLInputElement>('JSON').type).toBe('radio')
		expect(screen.getByLabelText<HTMLInputElement>('Logs').type).toBe('checkbox')
		for (const option of ['CSV', 'Logs', 'Diff']) fireEvent.click(screen.getByLabelText(option))
		fireEvent.click(button('Submit'))
		expect(submit).toHaveBeenCalledWith({ format: ['CSV'], extras: ['Logs', 'Diff'] })
	})
})
