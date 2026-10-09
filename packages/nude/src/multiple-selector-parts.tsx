'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useState, type ComponentPropsWithRef, type ElementType, type ReactNode, type JSX } from 'react'
import { Chip } from './chip'
import { Empty, Frame, Group, Input as ComboboxInput, ItemIndicator, List, Option } from './combobox-parts'
import { createPicker, type Picker } from './lib/picker'
import type { Styled } from './styled'

const picker: Picker<string[]> = createPicker<string[]>('MultipleSelector', 'multiple-selector', {
	closeOnSelect: false,
	isEmpty: value => !value || value.length === 0,
})
const Provider: Picker<string[]>['Provider'] = picker.Provider
const Trigger: Picker<string[]>['Trigger'] = picker.Trigger
const PickerValue: Picker<string[]>['Value'] = picker.Value
const usePickerState: Picker<string[]>['usePickerState'] = picker.usePickerState

type SelectionContextValue = {
	selected: string[]
	fixed: string[]
	/** True once `max` values are chosen: nothing more can be added. */
	full: boolean
	search: string
	setSearch: (search: string) => void
	toggle: (value: string) => void
	remove: (value: string) => void
	create: (text: string) => void
}

const [SelectionContext, useMultipleSelectorContext] =
	createRequiredContext<SelectionContextValue>('MultipleSelector.Root')
const useMultipleSelector: () => SelectionContextValue = useMultipleSelectorContext

type RootProps = {
	value?: string[]
	defaultValue?: string[]
	onValueChange?: (value: string[]) => void
	/** Values that are always selected and cannot be removed. */
	fixed?: string[]
	/** The most values that can be selected. */
	max?: number
	children?: ReactNode
}

const none: string[] = []

/**
 * A combobox that keeps its drawer open and collects values. A value is also its
 * label. Build the list from Combobox's parts, plus `Create` to allow new values.
 */
const Root = ({ value, defaultValue = none, onValueChange, fixed = none, max, children }: RootProps): JSX.Element => {
	const { state, actions } = usePickerState(value, defaultValue, onValueChange)
	const [search, setSearch] = useState('')

	const selected = [...new Set([...fixed, ...(state.value ?? none)])]
	const full = max !== undefined && selected.length >= max
	const set = (next: string[]) => actions.select(next)
	const remove = (item: string) => {
		if (!fixed.includes(item) && selected.includes(item)) set(selected.filter(existing => existing !== item))
	}

	return (
		<Provider
			state={{ value: selected, open: state.open }}
			actions={{
				...actions,
				setOpen: open => {
					if (!open) setSearch('')
					actions.setOpen(open)
				},
			}}
		>
			<SelectionContext
				value={{
					selected,
					fixed,
					full,
					search,
					setSearch,
					remove,
					toggle: item => (selected.includes(item) ? remove(item) : !full && set([...selected, item])),
					create: text => {
						const item = text.trim()
						setSearch('')
						if (item && !full && !selected.some(existing => existing.toLowerCase() === item.toLowerCase()))
							set([...selected, item])
					},
				}}
			>
				{children}
			</SelectionContext>
		</Provider>
	)
}

/** The count of chosen values, or `children` when given. */
const Value: Styled<typeof PickerValue> = ({ placeholder, children, ...props }) => {
	const { selected } = useMultipleSelector()

	return (
		<PickerValue placeholder={placeholder} {...props}>
			{children ?? `${selected.length} selected`}
		</PickerValue>
	)
}

type TagsProps = {
	/** The chip rendered per value. It receives `removeLabel`, `onRemove` and the value as children. */
	components?: { Tag?: ElementType }
}

/** One chip per chosen value, with a remove button unless the value is fixed. */
const Tags = ({ components }: TagsProps): ReactNode => {
	const { selected, fixed, remove } = useMultipleSelector()
	const Tag = components?.Tag ?? Chip.Tag

	return selected.map(item => (
		<Tag key={item} removeLabel={`Remove ${item}`} onRemove={fixed.includes(item) ? undefined : () => remove(item)}>
			{item}
		</Tag>
	))
}

const Input: Styled<typeof ComboboxInput> = props => {
	const { search, setSearch } = useMultipleSelector()
	return <ComboboxInput {...props} value={search} onValueChange={setSearch} />
}

/** Toggles its value. Fixed values are locked, and unchosen values lock once `max` is reached. */
const Item = ({
	value,
	disabled,
	...props
}: Omit<ComponentPropsWithRef<typeof Option>, 'checked' | 'onPick'>): JSX.Element => {
	const { selected, fixed, full, toggle } = useMultipleSelector()
	const checked = selected.includes(value)

	return (
		<Option
			{...props}
			value={value}
			checked={checked}
			disabled={disabled || fixed.includes(value) || (full && !checked)}
			onPick={toggle}
		/>
	)
}

/** Offers the typed text as a new value. Hidden when empty, already chosen, or the selection is full. */
const Create = ({
	children = 'Create',
	...props
}: Omit<ComponentPropsWithRef<typeof Option>, 'value' | 'checked' | 'onPick'>): ReactNode => {
	const { selected, full, search, create } = useMultipleSelector()
	const typed = search.trim()
	if (!typed || full || selected.some(existing => existing.toLowerCase() === typed.toLowerCase())) return null

	return (
		<Option {...props} forceMount value={`__create__${typed}`} checked={false} onPick={() => create(typed)}>
			{children} “{typed}”
		</Option>
	)
}

export {
	Root,
	Trigger,
	Value,
	Tags,
	Frame,
	Input,
	List,
	Empty,
	Group,
	Item,
	ItemIndicator,
	Create,
	useMultipleSelector,
}
export type { RootProps }
