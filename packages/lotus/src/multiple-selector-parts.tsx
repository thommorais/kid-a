'use client'

import * as Nude from '@journ/nude/multiple-selector-parts'
import type { ComponentPropsWithRef } from 'react'
import { Chip } from './chip'
import { Input as ComboboxInput, Empty, Frame, Group, ItemIndicator, List, option } from './combobox-parts'
import { stylePicker } from './lib/picker'

const { Root, useMultipleSelector } = Nude
const { Trigger, Value } = stylePicker(Nude)

const Tags = () => <Nude.Tags components={{ Tag: Chip.Tag }} />

const Input = (props: ComponentPropsWithRef<typeof ComboboxInput>) => {
	const { search, setSearch } = useMultipleSelector()
	return <ComboboxInput {...props} value={search} onValueChange={setSearch} />
}

const Item = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Item>) => (
	<Nude.Item {...props} className={option(className)} />
)

const Create = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Create>) => (
	<Nude.Create {...props} className={option(className)} />
)

export type { RootProps } from '@journ/nude/multiple-selector-parts'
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
