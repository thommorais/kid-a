import type { JSX } from '@solidjs/web'
import { For, createContext, createSignal, omit, useContext, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { part } from './part.jsx'

type TagInputContextValue = {
	state: { readonly tags: readonly string[]; readonly text: string; readonly invalid: boolean }
	actions: {
		edit: (text: string) => void
		add: (...tags: string[]) => void
		remove: (tag: string) => void
		removeLast: () => void
	}
	meta: { readonly disabled: boolean }
}

type TagInputProps = ParentProps<{
	value?: readonly string[]
	defaultValue?: readonly string[]
	onValueChange?: (tags: readonly string[]) => void
	validate?: (tag: string) => boolean
	disabled?: boolean
}>

const Context = createContext<TagInputContextValue>()
const TagContext = createContext<{ readonly value: string }>()
const useTagInput = (): TagInputContextValue => useContext(Context)
const Provider = (props: ParentProps<TagInputContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

const Root = (props: TagInputProps): JSX.Element => {
	const [tags, setTags] = createControllable<readonly string[]>({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? [],
		onChange: next => props.onValueChange?.(next),
	})
	const [text, setText] = createSignal('')
	const [invalid, setInvalid] = createSignal(false)
	const edit = (next: string) => {
		setInvalid(false)
		setText(next)
	}
	const add = (...incoming: string[]) => {
		if (props.disabled) return
		const result = incoming.reduce<{ tags: readonly string[]; rejected: boolean }>(
			(current, raw) => {
				const tag = raw.trim()
				if (!tag || current.tags.some(existing => existing.toLowerCase() === tag.toLowerCase())) return current
				if (props.validate && !props.validate(tag)) return { ...current, rejected: true }
				return { ...current, tags: [...current.tags, tag] }
			},
			{ tags: tags(), rejected: false },
		)
		if (result.tags !== tags()) setTags(result.tags)
		setInvalid(result.rejected)
		if (!result.rejected) setText('')
	}
	const remove = (tag: string) => {
		if (!props.disabled) setTags(current => current.filter(existing => existing !== tag))
	}
	const removeLast = () => {
		if (!props.disabled) setTags(current => (current.length ? current.slice(0, -1) : current))
	}
	return (
		<Provider
			state={{
				get tags() {
					return tags()
				},
				get text() {
					return text()
				},
				get invalid() {
					return invalid()
				},
			}}
			actions={{ edit, add, remove, removeLast }}
			meta={{
				get disabled() {
					return props.disabled ?? false
				},
			}}
		>
			{props.children}
		</Provider>
	)
}

type TagFieldProps = Omit<
	JSX.InputHTMLAttributes<HTMLInputElement>,
	'value' | 'onInput' | 'onKeyDown' | 'onBlur' | 'onPaste'
> & {
	onInput?: JSX.EventHandler<HTMLInputElement, InputEvent>
	onKeyDown?: JSX.EventHandler<HTMLInputElement, KeyboardEvent>
	onBlur?: JSX.EventHandler<HTMLInputElement, FocusEvent>
	onPaste?: JSX.EventHandler<HTMLInputElement, ClipboardEvent>
}

const Field = (props: TagFieldProps): JSX.Element => {
	const context = useTagInput()
	return (
		<input
			{...omit(props, 'onInput', 'onKeyDown', 'onBlur', 'onPaste')}
			data-slot='tag-input-field'
			value={context.state.text}
			disabled={context.meta.disabled || props.disabled}
			aria-invalid={context.state.invalid ? 'true' : undefined}
			onInput={event =>
				composeEventHandlers(props.onInput, () => context.actions.edit(event.currentTarget.value))(event)
			}
			onKeyDown={event =>
				composeEventHandlers(props.onKeyDown, () => {
					if (event.isComposing) return
					if (event.key === 'Enter' || event.key === ',') {
						event.preventDefault()
						context.actions.add(context.state.text)
					}
					if (event.key === 'Backspace' && !context.state.text) context.actions.removeLast()
				})(event)
			}
			onBlur={event => composeEventHandlers(props.onBlur, () => context.actions.add(context.state.text))(event)}
			onPaste={event =>
				composeEventHandlers(props.onPaste, () => {
					const pasted = event.clipboardData?.getData('text') ?? ''
					if (/[,\n;]/.test(pasted)) {
						event.preventDefault()
						context.actions.add(...pasted.split(/[,\n;]+/))
					}
				})(event)
			}
		/>
	)
}

const Tag = (props: JSX.HTMLAttributes<HTMLSpanElement> & { value: string }): JSX.Element => (
	<TagContext
		value={{
			get value() {
				return props.value
			},
		}}
	>
		<span {...omit(props, 'value')} data-slot='tag-input-tag' />
	</TagContext>
)

const Remove = (props: ButtonProps): JSX.Element => {
	const context = useTagInput()
	const tag = useContext(TagContext)
	return (
		<Button
			{...omit(props, 'onClick')}
			data-slot='tag-input-remove'
			aria-label={props['aria-label'] ?? `Remove ${tag.value}`}
			disabled={context.meta.disabled || props.disabled}
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.remove(tag.value))(event)}
		/>
	)
}

const Tags = (): JSX.Element => {
	const context = useTagInput()
	return (
		<For each={context.state.tags}>
			{tag => (
				<Tag value={tag}>
					{tag}
					<Remove />
				</Tag>
			)}
		</For>
	)
}

const Frame = part('div', 'tag-input')
const TagInput = { Root, Provider, Frame, Field, Tags, Tag, Remove }

export { TagInput, useTagInput }
export type { TagInputContextValue, TagInputProps, TagFieldProps }
