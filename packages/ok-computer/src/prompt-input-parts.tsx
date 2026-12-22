'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { Button } from '@journ/nude/button'
import { useRef, useState, type ComponentPropsWithRef, type JSX } from 'react'
import type { ActionProps } from './lib/button-props'

type Prompt = { text: string; files: readonly File[] }
type PromptInputContextValue = {
	state: {
		text: string
		files: readonly File[]
		ready: boolean
		streaming: boolean
		disabled: boolean
		stoppable: boolean
	}
	actions: {
		setText: (text: string) => void
		addFiles: (files: readonly File[]) => void
		removeFile: (index: number) => void
		stop: () => void
	}
}
type RootProps = Omit<ComponentPropsWithRef<'form'>, 'onSubmit' | 'defaultValue'> & {
	value?: string
	defaultValue?: string
	onValueChange?: (text: string) => void
	onSubmit: (prompt: Prompt) => void
	onStop?: () => void
	streaming?: boolean
	disabled?: boolean
}

const [PromptInputContext, usePromptInputContext] = createRequiredContext<PromptInputContextValue>('PromptInput.Root')
const usePromptInput: () => PromptInputContextValue = usePromptInputContext

const Root = ({
	value,
	defaultValue = '',
	onValueChange,
	onSubmit,
	onStop,
	streaming = false,
	disabled = false,
	...props
}: RootProps): JSX.Element => {
	const [stored, setText] = useControllableState(value, defaultValue, onValueChange)
	const [files, setFiles] = useState<readonly File[]>([])
	const text = stored ?? ''
	const ready = !disabled && !streaming && (text.trim() !== '' || files.length > 0)
	return (
		<PromptInputContext
			value={{
				state: { text, files, ready, streaming, disabled, stoppable: onStop !== undefined },
				actions: {
					setText,
					addFiles: added => setFiles(list => [...list, ...added]),
					removeFile: index => setFiles(list => list.filter((_, at) => at !== index)),
					stop: () => onStop?.(),
				},
			}}
		>
			<form
				data-slot='prompt-input'
				data-streaming={streaming ? '' : undefined}
				{...props}
				onSubmit={event => {
					event.preventDefault()
					if (!ready) return
					onSubmit({ text: text.trim(), files })
					setText('')
					setFiles([])
				}}
			/>
		</PromptInputContext>
	)
}

type TextareaProps = Omit<ComponentPropsWithRef<'textarea'>, 'value' | 'defaultValue' | 'onChange'>

/** Enter sends, Shift+Enter adds a line, and keys that finish an IME composition never send. */
const Textarea = ({ disabled, onKeyDown, ...props }: TextareaProps): JSX.Element => {
	const { state, actions } = usePromptInput()
	return (
		<textarea
			rows={2}
			aria-label='Message'
			data-slot='prompt-input-textarea'
			{...props}
			disabled={state.disabled || disabled}
			value={state.text}
			onChange={event => actions.setText(event.currentTarget.value)}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (event.defaultPrevented || event.key !== 'Enter' || event.shiftKey) return
				if (event.nativeEvent.isComposing || event.keyCode === 229) return
				event.preventDefault()
				if (!event.repeat && state.ready) event.currentTarget.form?.requestSubmit()
			}}
		/>
	)
}

type AttachProps = ActionProps & { accept?: string; multiple?: boolean }

const Attach = ({ accept, multiple = true, disabled, ...props }: AttachProps): JSX.Element => {
	const { state, actions } = usePromptInput()
	const picker = useRef<HTMLInputElement>(null)
	return (
		<>
			<input
				hidden
				type='file'
				multiple={multiple}
				accept={accept}
				data-slot='prompt-input-picker'
				ref={picker}
				onChange={event => {
					actions.addFiles(Array.from(event.currentTarget.files ?? []))
					event.currentTarget.value = ''
				}}
			/>
			<Button
				data-slot='prompt-input-attach'
				{...props}
				disabled={state.disabled || disabled}
				onClick={() => picker.current?.click()}
			/>
		</>
	)
}

const Submit = ({ disabled, ...props }: ActionProps): JSX.Element => {
	const { state } = usePromptInput()
	return <Button data-slot='prompt-input-submit' {...props} type='submit' disabled={!state.ready || disabled} />
}

const Stop = ({ disabled, ...props }: ActionProps): JSX.Element => {
	const { state, actions } = usePromptInput()
	return (
		<Button
			data-slot='prompt-input-stop'
			{...props}
			disabled={!state.stoppable || disabled}
			onClick={() => actions.stop()}
		/>
	)
}

export { Attach, Root, Stop, Submit, Textarea, usePromptInput }
export type { AttachProps, Prompt, PromptInputContextValue, RootProps, TextareaProps }
