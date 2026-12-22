import { Button, type ButtonProps } from '@journ/nude-solid/button'
import { createControllable } from '@journ/nude-solid/controllable'
import type { JSX } from '@solidjs/web'
import { createSignal, omit } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'

type Prompt = { text: string; files: readonly File[] }
type PromptInputContextValue = {
	state: {
		readonly text: string
		readonly files: readonly File[]
		readonly ready: boolean
		readonly streaming: boolean
		readonly disabled: boolean
		readonly stoppable: boolean
	}
	actions: {
		setText: (text: string) => void
		addFiles: (files: readonly File[]) => void
		removeFile: (index: number) => void
		stop: () => void
	}
}
type PromptInputProps = Omit<JSX.FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> & {
	value?: string
	defaultValue?: string
	onValueChange?: (text: string) => void
	onSubmit: (prompt: Prompt) => void
	onStop?: () => void
	streaming?: boolean
	disabled?: boolean
}

const { Provider, use: usePromptInput } = createPartContext<PromptInputContextValue>()

const Root = (props: PromptInputProps): JSX.Element => {
	const [text, setText] = createControllable({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? '',
		onChange: value => props.onValueChange?.(value),
	})
	const [files, setFiles] = createSignal<File[]>([])
	const ready = () => !props.disabled && !props.streaming && (!!text().trim() || files().length > 0)
	return (
		<Provider
			state={{
				get text() {
					return text()
				},
				get files() {
					return files()
				},
				get ready() {
					return ready()
				},
				get streaming() {
					return props.streaming ?? false
				},
				get disabled() {
					return props.disabled ?? false
				},
				get stoppable() {
					return !!props.onStop
				},
			}}
			actions={{
				setText,
				addFiles: added => setFiles(list => [...list, ...added]),
				removeFile: index => setFiles(list => list.filter((_, at) => at !== index)),
				stop: () => props.onStop?.(),
			}}
		>
			<form
				{...omit(props, 'value', 'defaultValue', 'onValueChange', 'onSubmit', 'onStop', 'streaming', 'disabled')}
				data-slot='prompt-input'
				data-streaming={props.streaming ? '' : undefined}
				onSubmit={event => {
					event.preventDefault()
					if (!ready()) return
					props.onSubmit({ text: text().trim(), files: files() })
					setText('')
					setFiles([])
				}}
			/>
		</Provider>
	)
}

/** Enter sends, Shift+Enter adds a line, and keys that finish an IME composition never send. */
const Textarea = (
	props: Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onInput' | 'onKeyDown'>,
): JSX.Element => {
	const context = usePromptInput()
	return (
		<textarea
			rows={2}
			{...props}
			aria-label={props['aria-label'] ?? 'Message'}
			data-slot='prompt-input-textarea'
			disabled={context.state.disabled || props.disabled}
			value={context.state.text}
			onInput={event => context.actions.setText(event.currentTarget.value)}
			onKeyDown={event => {
				if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return
				event.preventDefault()
				if (!event.repeat && context.state.ready) event.currentTarget.form?.requestSubmit()
			}}
		/>
	)
}

const Attach = (props: Omit<ButtonProps, 'onClick'> & { accept?: string; multiple?: boolean }): JSX.Element => {
	const context = usePromptInput()
	let picker: HTMLInputElement | undefined
	return (
		<>
			<input
				hidden
				type='file'
				multiple={props.multiple ?? true}
				accept={props.accept}
				data-slot='prompt-input-picker'
				ref={element => {
					picker = element
				}}
				onChange={event => {
					context.actions.addFiles(Array.from(event.currentTarget.files ?? []))
					event.currentTarget.value = ''
				}}
			/>
			<Button
				{...omit(props, 'accept', 'multiple')}
				data-slot='prompt-input-attach'
				disabled={context.state.disabled || props.disabled}
				onClick={() => picker?.click()}
			/>
		</>
	)
}

const Submit = (props: Omit<ButtonProps, 'type'>): JSX.Element => {
	const context = usePromptInput()
	return (
		<Button
			{...props}
			type='submit'
			data-slot='prompt-input-submit'
			disabled={!context.state.ready || props.disabled}
		/>
	)
}

const Stop = (props: Omit<ButtonProps, 'onClick'>): JSX.Element => {
	const context = usePromptInput()
	return (
		<Button
			{...props}
			data-slot='prompt-input-stop'
			disabled={!context.state.stoppable || props.disabled}
			onClick={() => context.actions.stop()}
		/>
	)
}

const PromptInput = { Root, Provider, Textarea, Attach, Submit, Stop }

export { PromptInput, usePromptInput }
export type { Prompt, PromptInputContextValue, PromptInputProps }
