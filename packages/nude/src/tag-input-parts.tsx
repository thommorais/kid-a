'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import {
	useState,
	type ClipboardEvent,
	type ComponentPropsWithRef,
	type ElementType,
	type ReactNode,
	type JSX,
} from 'react'
import { Chip, type ChipTagProps } from './chip'
import { Composer } from './composer'
import type { Styled } from './styled'

type TagInputContextValue = {
	tags: string[]
	text: string
	invalid: boolean
	setText: (text: string) => void
	add: (...tags: string[]) => void
	remove: (tag: string) => void
	removeLast: () => void
}

const [TagInputContext, useTagInputContext] = createRequiredContext<TagInputContextValue>('TagInput.Root')
const useTagInput: () => TagInputContextValue = useTagInputContext

type RootProps = Omit<ComponentPropsWithRef<'div'>, 'defaultValue' | 'onChange'> & {
	value?: string[]
	defaultValue?: string[]
	onValueChange?: (tags: string[]) => void
	/** Return false to refuse a tag, e.g. an invalid email. The text stays so it can be fixed. */
	validate?: (tag: string) => boolean
	children?: ReactNode
}

const none: string[] = []

/** Tags are trimmed, unique (ignoring case) and never empty. */
const Root = ({ value, defaultValue = none, onValueChange, validate, children, ...props }: RootProps): JSX.Element => {
	const [stored, setStored] = useControllableState(value, defaultValue, onValueChange)
	const tags = stored ?? none
	const [text, setText] = useState('')
	const [invalid, setInvalid] = useState(false)

	const add = (...incoming: string[]) => {
		const next = [...tags]
		let refused = false
		for (const raw of incoming) {
			const tag = raw.trim()
			if (!tag || next.some(existing => existing.toLowerCase() === tag.toLowerCase())) continue
			if (validate && !validate(tag)) {
				refused = true
				continue
			}
			next.push(tag)
		}
		setInvalid(refused)
		if (next.length !== tags.length) setStored(next)
		if (!refused) setText('')
	}

	return (
		<TagInputContext
			value={{
				tags,
				text,
				invalid,
				setText: next => (setInvalid(false), setText(next)),
				add,
				remove: tag => setStored(tags.filter(existing => existing !== tag)),
				removeLast: () => tags.length > 0 && setStored(tags.slice(0, -1)),
			}}
		>
			<Composer.Root data-slot='tag-input' {...props}>
				{children}
			</Composer.Root>
		</TagInputContext>
	)
}

type TagComponents = {
	/** The chip rendered per tag. It receives `removeLabel`, `onRemove` and the tag as children. */
	components?: { Tag?: ElementType }
}

type TagProps = Omit<ChipTagProps, 'children' | 'onRemove'> & TagComponents & { value: string }

const Tag = ({ value, components, ...props }: TagProps): JSX.Element => {
	const { remove } = useTagInput()
	const ChipTag = components?.Tag ?? Chip.Tag

	return (
		<ChipTag data-slot='tag-input-tag' removeLabel={`Remove ${value}`} onRemove={() => remove(value)} {...props}>
			{value}
		</ChipTag>
	)
}

/** One `Tag` per value. Use `useTagInput` and `Tag` yourself for a custom list. */
const Tags = ({ components }: TagComponents): ReactNode => {
	const { tags } = useTagInput()
	return tags.map(tag => <Tag key={tag} value={tag} components={components} />)
}

const Field: Styled<typeof Composer.Input> = ({ onKeyDown, onBlur, onPaste, ...props }) => {
	const { text, invalid, setText, add, removeLast } = useTagInput()

	return (
		<Composer.Input
			data-slot='tag-input-field'
			aria-invalid={invalid || undefined}
			{...props}
			value={text}
			onChange={event => setText(event.target.value)}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (event.key === 'Enter' || event.key === ',') {
					event.preventDefault()
					add(text)
				}
				if (event.key === 'Backspace' && text === '') removeLast()
			}}
			onBlur={event => {
				onBlur?.(event)
				add(text)
			}}
			onPaste={(event: ClipboardEvent<HTMLInputElement>) => {
				onPaste?.(event)
				const pasted = event.clipboardData.getData('text')
				if (/[,\n;]/.test(pasted)) {
					event.preventDefault()
					add(...pasted.split(/[,\n;]+/))
				}
			}}
		/>
	)
}

export { Root, Tag, Tags, Field, useTagInput }
export type { RootProps, TagProps }
