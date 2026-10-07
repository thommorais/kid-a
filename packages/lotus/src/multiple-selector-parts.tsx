'use client'

import * as Nude from '@journ/nude/multiple-selector-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { Chip } from './chip'
import { Input as ComboboxInput, Empty, Frame, Group, ItemIndicator, List, option } from './combobox-parts'
import { stylePicker, type PickerTrigger, type PickerValue } from './lib/picker'

const Root: typeof Nude.Root = Nude.Root
const useMultipleSelector: typeof Nude.useMultipleSelector = Nude.useMultipleSelector
const picker = stylePicker(Nude)
const Trigger: PickerTrigger = picker.Trigger
const Value: PickerValue<ComponentPropsWithRef<typeof Nude.Value>> = picker.Value

const Tags = (): JSX.Element => <Nude.Tags components={{ Tag: Chip.Tag }} />

const Input: Styled<typeof ComboboxInput> = props => {
	const { search, setSearch } = useMultipleSelector()
	return <ComboboxInput {...props} value={search} onValueChange={setSearch} />
}

const Item: Styled<typeof Nude.Item> = ({ className, ...props }) => (
	<Nude.Item {...props} className={option(className)} />
)

const Create: Styled<typeof Nude.Create> = ({ className, ...props }) => (
	<Nude.Create {...props} className={option(className)} />
)

export type { RootProps } from '@journ/nude/multiple-selector-parts'
import type { Styled } from '@journ/nude/styled'
export {
	Create,
	Empty,
	Frame,
	Group,
	Input,
	Item,
	ItemIndicator,
	List,
	Root,
	Tags,
	Trigger,
	useMultipleSelector,
	Value,
}
