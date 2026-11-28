'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Command, useCommandState } from 'cmdk'
import { useMemo, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { part } from './lib/part'
import { createPicker, type Picker, type PickerActions, type PickerContextValue, type PickerState } from './lib/picker'
import type { Styled } from './styled'

type ComboboxState = PickerState<string>
type ComboboxActions = PickerActions<string>
type ComboboxContextValue = Omit<PickerContextValue<string, object>, 'meta'>

const picker: Picker<string> = createPicker<string>('Combobox', 'combobox')
const ContextProvider: Picker<string>['ContextProvider'] = picker.ContextProvider
const Provider: Picker<string>['Provider'] = picker.Provider
const Trigger: Picker<string>['Trigger'] = picker.Trigger
const Value: Picker<string>['Value'] = picker.Value
const useCombobox: Picker<string>['usePicker'] = picker.usePicker
const usePickerState: Picker<string>['usePickerState'] = picker.usePickerState
const [ItemContext, useComboboxItem] = createRequiredContext<{ checked: boolean }>('Combobox.Item')

const normalize = (text: string) =>
	text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()

// One cache per mounted collection; changing children releases removed item text.
const createFilter = () => {
	const items = new Map<string, string>()
	let query = ''
	let normalizedQuery = ''
	return (value: string, search: string, keywords?: string[]) => {
		if (search !== query) {
			query = search
			normalizedQuery = normalize(search)
		}
		const text = keywords?.length ? keywords.join(' ') : value
		let normalized = items.get(text)
		if (normalized === undefined) {
			normalized = normalize(text)
			items.set(text, normalized)
		}
		return normalized.includes(normalizedQuery) ? 1 : 0
	}
}

type RootProps = {
	value?: string | null
	defaultValue?: string | null
	onValueChange?: (value: string) => void
	children?: ReactNode
}

const Root = ({ value, defaultValue = null, onValueChange, children }: RootProps): JSX.Element => {
	const { state, actions } = usePickerState(value, defaultValue, onValueChange)
	return (
		<Provider state={state} actions={actions}>
			{children}
		</Provider>
	)
}

/** Matches without accents or case, against the item's keywords when it has any. */
const Frame: Styled<typeof Command> = ({ children, ...props }) => {
	const filter = useMemo(createFilter, [children])
	return (
		<Command data-slot='combobox' loop filter={filter} {...props}>
			{children}
		</Command>
	)
}
const Input: Styled<typeof Command.Input> = part(Command.Input, 'combobox-input')
const List: Styled<typeof Command.List> = part(Command.List, 'combobox-list')
const Empty: Styled<typeof Command.Empty> = part(Command.Empty, 'combobox-empty')
const Group: Styled<typeof Command.Group> = part(Command.Group, 'combobox-group')

type ItemProps = Omit<ComponentPropsWithRef<typeof Command.Item>, 'value'> & {
	value: string
}

type OptionProps = ItemProps & {
	checked: boolean
	/** Runs with the option's value when it is chosen. */
	onPick: (value: string) => void
}

/** An option that knows nothing about the picker around it. Combobox, MultipleSelector and others build their items from it. */
const Option = ({ value, checked, onPick, onSelect, ...props }: OptionProps): JSX.Element => (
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

const Item = (props: ItemProps): JSX.Element => {
	const { state, actions } = useCombobox()
	return <Option {...props} checked={state.value === props.value} onPick={actions.select} />
}

/** Rendered only inside the checked item. */
const ItemIndicator = (props: ComponentPropsWithRef<'span'>): ReactNode => {
	const item = useComboboxItem()
	if (!item.checked) return null

	return <span data-slot='combobox-item-indicator' aria-hidden {...props} />
}

type CreateProps = Omit<ItemProps, 'value' | 'onSelect'> & { onCreate: (value: string) => void }
/** Only offered for a nonempty query without matching options. */
const Create = ({ onCreate, ...props }: CreateProps): ReactNode => {
	const query = useCommandState(state => state.search.trim())
	const count = useCommandState(state => state.filtered.count)
	const { actions } = useCombobox()
	if (!query || count > 0) return null
	return (
		<Command.Item
			{...props}
			data-slot='combobox-create'
			forceMount
			value={query}
			onSelect={() => {
				onCreate(query)
				actions.select(query)
			}}
		/>
	)
}

export {
	Create,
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
	usePickerState,
}
export type { CreateProps, ComboboxActions, ComboboxContextValue, ComboboxState, ItemProps, OptionProps, RootProps }
