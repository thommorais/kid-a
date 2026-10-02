'use client'

import { createRequiredContext } from '@journ/lift'
import { Command } from 'cmdk'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { part } from './lib/part'
import { createPicker, type PickerActions, type PickerContextValue, type PickerState } from './lib/picker'

type ComboboxState = PickerState<string>
type ComboboxActions = PickerActions<string>
type ComboboxContextValue = Omit<PickerContextValue<string, object>, 'meta'>

const {
	ContextProvider,
	Provider,
	Trigger,
	Value,
	usePicker: useCombobox,
	usePickerState,
} = createPicker<string>('Combobox', 'combobox')
const [ItemContext, useComboboxItem] = createRequiredContext<{ checked: boolean }>('Combobox.Item')

const normalize = (text: string) =>
	text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()

const matchKeywords = (value: string, search: string, keywords?: string[]) =>
	normalize(keywords?.length ? keywords.join(' ') : value).includes(normalize(search)) ? 1 : 0

type RootProps = {
	value?: string | null
	defaultValue?: string | null
	onValueChange?: (value: string) => void
	children?: ReactNode
}

const Root = ({ value, defaultValue = null, onValueChange, children }: RootProps) => {
	const { state, actions } = usePickerState(value, defaultValue, onValueChange)
	return (
		<Provider state={state} actions={actions}>
			{children}
		</Provider>
	)
}

/** Matches without accents or case, against the item's keywords when it has any. */
const Frame = part(Command, 'combobox', { loop: true, filter: matchKeywords })
const Input = part(Command.Input, 'combobox-input')
const List = part(Command.List, 'combobox-list')
const Empty = part(Command.Empty, 'combobox-empty')
const Group = part(Command.Group, 'combobox-group')

type ItemProps = Omit<ComponentPropsWithRef<typeof Command.Item>, 'value'> & {
	value: string
}

type OptionProps = ItemProps & {
	checked: boolean
	/** Runs with the option's value when it is chosen. */
	onPick: (value: string) => void
}

/** An option that knows nothing about the picker around it. Combobox, MultipleSelector and others build their items from it. */
const Option = ({ value, checked, onPick, onSelect, ...props }: OptionProps) => (
	<ItemContext value={{ checked }}>
		<Command.Item
			data-slot='combobox-item'
			data-checked={checked}
			value={value}
			{...props}
			onSelect={search => {
				onSelect?.(search)
				onPick(value)
			}}
		/>
	</ItemContext>
)

const Item = (props: ItemProps) => {
	const { state, actions } = useCombobox()
	return <Option {...props} checked={state.value === props.value} onPick={actions.select} />
}

/** Rendered only inside the checked item. */
const ItemIndicator = (props: ComponentPropsWithRef<'span'>) => {
	const item = useComboboxItem()
	if (!item.checked) return null

	return <span data-slot='combobox-item-indicator' aria-hidden {...props} />
}

export {
	ContextProvider,
	Provider,
	Root,
	Trigger,
	Value,
	Frame,
	Input,
	List,
	Empty,
	Group,
	Item,
	ItemIndicator,
	Option,
	useCombobox,
}
export type { ComboboxActions, ComboboxContextValue, ComboboxState, ItemProps, OptionProps, RootProps }
