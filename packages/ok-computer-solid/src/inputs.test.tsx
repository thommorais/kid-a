import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { createSignal, flush, For } from 'solid-js'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { Attachment } from './attachment.jsx'
import { Checkpoint } from './checkpoint.jsx'
import { ModelSelector } from './model-selector.jsx'
import { PromptInput, usePromptInput } from './prompt-input.jsx'
import { Questionnaire, type Question } from './questionnaire.jsx'
import { Suggestions } from './suggestion.jsx'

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

const Files = () => {
	const prompt = usePromptInput()
	return (
		<For each={prompt.state.files}>
			{(file, index) => (
				<Attachment.Root name={file.name} size={file.size} onRemove={() => prompt.actions.removeFile(index())}>
					<Attachment.Name />
					<Attachment.Remove>×</Attachment.Remove>
				</Attachment.Root>
			)}
		</For>
	)
}

describe('PromptInput', () => {
	it('keeps newlines and IME composition, removes files and submits once on Enter', () => {
		const submit = vi.fn()
		const { ui, host, button, click } = mount(() => (
			<PromptInput.Root onSubmit={submit}>
				<Files />
				<PromptInput.Textarea aria-label='Message' />
				<PromptInput.Attach>Attach</PromptInput.Attach>
				<PromptInput.Submit>Send</PromptInput.Submit>
			</PromptInput.Root>
		))
		const field = ui.getByRole('textbox', { name: 'Message' }) as HTMLTextAreaElement
		expect(button('Send').hasAttribute('disabled')).toBe(true)
		const file = new File(['x'], 'a.txt')
		fireEvent.change(host.querySelector('input[type=file]')!, { target: { files: [file, new File([], 'b.txt')] } })
		flush()
		click('Remove b.txt')
		fireEvent.input(field, { target: { value: ' hello ' } })
		flush()
		fireEvent.keyDown(field, { key: 'Enter', shiftKey: true })
		fireEvent.keyDown(field, { key: 'Enter', isComposing: true })
		expect(submit).not.toHaveBeenCalled()
		fireEvent.keyDown(field, { key: 'Enter' })
		flush()
		expect(submit).toHaveBeenCalledOnce()
		expect(submit).toHaveBeenCalledWith({ text: 'hello', files: [file] })
		expect(field.value).toBe('')
		expect(button('Send').hasAttribute('disabled')).toBe(true)
		expect(host.querySelector('[data-slot="attachment"]')).toBeNull()
	})

	it('opens the file picker from the attach button', () => {
		const { host, click } = mount(() => (
			<PromptInput.Root onSubmit={() => {}}>
				<PromptInput.Attach accept='image/*'>Attach</PromptInput.Attach>
			</PromptInput.Root>
		))
		const picker = host.querySelector('input[type=file]') as HTMLInputElement
		const open = vi.spyOn(picker, 'click')
		click('Attach')
		expect(open).toHaveBeenCalledOnce()
		expect(picker.accept).toBe('image/*')
		expect(picker.hidden).toBe(true)
	})

	it('blocks sending while streaming and stops on request', () => {
		const onStop = vi.fn()
		const [streaming, setStreaming] = createSignal(true)
		const submit = vi.fn()
		const { ui, button, click, host } = mount(() => (
			<PromptInput.Root streaming={streaming()} onStop={onStop} onSubmit={submit} defaultValue='Hi'>
				<PromptInput.Textarea aria-label='Message' />
				<PromptInput.Stop>Stop</PromptInput.Stop>
				<PromptInput.Submit>Send</PromptInput.Submit>
			</PromptInput.Root>
		))
		expect(host.querySelector('form')?.hasAttribute('data-streaming')).toBe(true)
		expect(button('Send').hasAttribute('disabled')).toBe(true)
		fireEvent.keyDown(ui.getByRole('textbox'), { key: 'Enter' })
		expect(submit).not.toHaveBeenCalled()
		click('Stop')
		expect(onStop).toHaveBeenCalledOnce()
		setStreaming(false)
		flush()
		expect(button('Send').hasAttribute('disabled')).toBe(false)
	})

	it('follows a controlled value', () => {
		const [value, setValue] = createSignal('draft')
		const { ui } = mount(() => (
			<PromptInput.Root value={value()} onValueChange={setValue} onSubmit={() => {}}>
				<PromptInput.Textarea aria-label='Message' />
			</PromptInput.Root>
		))
		const field = ui.getByRole('textbox') as HTMLTextAreaElement
		expect(field.value).toBe('draft')
		fireEvent.input(field, { target: { value: 'draft 2' } })
		flush()
		expect(value()).toBe('draft 2')
	})
})

describe('Attachment', () => {
	it('links only safe URLs and shows the size', () => {
		const { ui, host } = mount(() => (
			<>
				<Attachment.Root name='a.png' url='https://example.org/a.png' size={2048}>
					<Attachment.Name />
					<Attachment.Size />
				</Attachment.Root>
				<Attachment.Root name='b.png' url='javascript:alert(1)'>
					<Attachment.Name />
				</Attachment.Root>
			</>
		))
		const link = ui.getByRole('link', { name: 'a.png' })
		expect(link.getAttribute('download')).toBe('a.png')
		expect(host.querySelector('[data-slot="attachment-size"]')?.textContent).toBe('2 KB')
		expect(ui.queryByRole('link', { name: 'b.png' })).toBeNull()
		expect(ui.getByText('b.png')).toBeTruthy()
	})
})

describe('Suggestions, ModelSelector and Checkpoint', () => {
	it('forwards suggestion, model, effort and restore events', () => {
		const changed = vi.fn()
		const { ui, click } = mount(() => (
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
			</>
		))
		fireEvent.change(ui.getByLabelText('Model'), { target: { value: 'b' } })
		fireEvent.change(ui.getByLabelText('Reasoning effort'), { target: { value: 'high' } })
		click('Review')
		click('Explain it')
		click('Restore')
		expect(changed.mock.calls).toEqual([['b'], ['high'], ['Review'], ['Explain'], ['restore']])
		expect((ui.getByLabelText('Reasoning effort') as HTMLSelectElement).options.length).toBe(3)
	})

	it('disables suggestions and restore together', () => {
		const { button } = mount(() => (
			<>
				<Suggestions.Root disabled onSelect={() => {}}>
					<Suggestions.Item prompt='Review' />
				</Suggestions.Root>
				<Checkpoint.Root disabled onRestore={() => {}}>
					<Checkpoint.Restore>Restore</Checkpoint.Restore>
				</Checkpoint.Root>
			</>
		))
		expect(button('Review').hasAttribute('disabled')).toBe(true)
		expect(button('Restore').hasAttribute('disabled')).toBe(true)
	})
})

describe('Questionnaire', () => {
	it('collects choices by question id', () => {
		const submit = vi.fn()
		const questions: Question[] = [
			{ id: 'format', question: 'Which format?', options: ['JSON', 'CSV'] },
			{ id: 'extras', question: 'Include?', options: ['Logs', 'Diff'], multiple: true },
		]
		const { ui, click } = mount(() => (
			<Questionnaire.Root questions={questions} onSubmit={submit}>
				<For each={questions}>
					{question => (
						<Questionnaire.Question question={question}>
							<Questionnaire.Legend />
							<For each={question.options}>{option => <Questionnaire.Option option={option} />}</For>
						</Questionnaire.Question>
					)}
				</For>
				<Questionnaire.Submit>Submit</Questionnaire.Submit>
			</Questionnaire.Root>
		))
		expect(ui.getByRole('group', { name: 'Which format?' })).toBeTruthy()
		expect((ui.getByLabelText('JSON') as HTMLInputElement).type).toBe('radio')
		expect((ui.getByLabelText('Logs') as HTMLInputElement).type).toBe('checkbox')
		fireEvent.click(ui.getByLabelText('CSV'))
		fireEvent.click(ui.getByLabelText('Logs'))
		fireEvent.click(ui.getByLabelText('Diff'))
		click('Submit')
		expect(submit).toHaveBeenCalledWith({ format: ['CSV'], extras: ['Logs', 'Diff'] })
	})
})
