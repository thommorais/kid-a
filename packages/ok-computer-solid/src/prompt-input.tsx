import { createControllable } from '@journ/nude-solid/controllable'
import type { JSX } from '@solidjs/web'
import { createSignal, For, Show } from 'solid-js'
import { Attachment } from './attachment.jsx'

export type Prompt = { text: string; files: readonly File[] }
export type PromptInputProps = {
	value?: string
	defaultValue?: string
	onValueChange?: (text: string) => void
	onSubmit: (message: Prompt) => void
	onStop?: () => void
	streaming?: boolean
	disabled?: boolean
	placeholder?: string
	accept?: string
	attachments?: boolean
	children?: JSX.Element
	class?: string
}
export const PromptInput = (props: PromptInputProps): JSX.Element => {
	const [text, setText] = createControllable({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? '',
		onChange: value => props.onValueChange?.(value),
	})
	const [files, setFiles] = createSignal<File[]>([])
	let picker: HTMLInputElement
	const ready = () => !props.disabled && !props.streaming && (!!text().trim() || files().length > 0)
	return (
		<form
			class={props.class}
			data-slot='ok-prompt'
			onSubmit={event => {
				event.preventDefault()
				if (!ready()) return
				props.onSubmit({ text: text().trim(), files: files() })
				setText('')
				setFiles([])
			}}
		>
			<div class='ok-actions'>
				<For each={files()}>
					{(file, index) => (
						<Attachment
							name={file.name}
							size={file.size}
							onRemove={() => setFiles(list => list.filter((_, at) => at !== index()))}
						/>
					)}
				</For>
			</div>
			<textarea
				aria-label='Message'
				rows={2}
				placeholder={props.placeholder ?? 'Ask a question…'}
				disabled={props.disabled}
				value={text()}
				onInput={event => setText(event.currentTarget.value)}
				onKeyDown={event => {
					if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return
					event.preventDefault()
					if (!event.repeat && ready()) event.currentTarget.form?.requestSubmit()
				}}
			/>
			<div class='ok-actions'>
				<Show when={props.attachments !== false}>
					<input
						hidden
						type='file'
						multiple
						accept={props.accept}
						ref={el => {
							picker = el
						}}
						onChange={event => {
							const added = Array.from(event.currentTarget.files ?? [])
							setFiles(list => [...list, ...added])
							event.currentTarget.value = ''
						}}
					/>
					<button
						type='button'
						class='ok-chip ok-round'
						disabled={props.disabled}
						aria-label='Attach files'
						onClick={() => picker.click()}
					>
						+
					</button>
				</Show>
				{props.children}
				<Show
					when={props.streaming}
					fallback={
						<button type='submit' class='ok-action ok-primary ok-round' aria-label='Send' disabled={!ready()}>
							↑
						</button>
					}
				>
					<button
						type='button'
						class='ok-action ok-primary ok-round'
						aria-label='Stop'
						disabled={!props.onStop}
						onClick={() => props.onStop?.()}
					>
						■
					</button>
				</Show>
			</div>
		</form>
	)
}
