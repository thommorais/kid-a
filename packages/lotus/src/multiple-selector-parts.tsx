'use client'

import * as Nude from '@journ/nude/multiple-selector-parts'
import type { ComponentPropsWithRef } from 'react'
import { Chip } from './chip'
import { Empty, Frame, Group, Input as ComboboxInput, ItemIndicator, List, option } from './combobox-parts'
import { stylePicker } from './lib/picker'

const { Root, useMultipleSelector } = Nude
const { Trigger, Value } = stylePicker(Nude)

/** One chip per chosen value, with a remove button unless the value is fixed. */
const Tags = () => <Nude.Tags components={{ Tag: Chip.Tag }} />

const Input = (props: ComponentPropsWithRef<typeof ComboboxInput>) => {
	const { search, setSearch } = useMultipleSelector()
	return <ComboboxInput {...props} value={search} onValueChange={setSearch} />
}

/** Toggles its value. Fixed values are locked, and unchosen values lock once `max` is reached. */
const Item = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Item>) => (
	<Nude.Item {...props} className={option(className)} />
)

/** Offers the typed text as a new value. Hidden when empty, already chosen, or the selection is full. */
const Create = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Create>) => (
	<Nude.Create {...props} className={option(className)} />
)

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
export type { RootProps } from '@journ/nude/multiple-selector-parts'
