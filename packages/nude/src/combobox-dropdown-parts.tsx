'use client'

import type { ReactNode } from 'react'
import { Combobox } from './combobox'
import { ContextProvider, usePickerState } from './combobox-parts'
import { Popover } from './popover'
const Provider = ({ children, ...props }: Parameters<typeof ContextProvider>[0]): ReactNode => (
	<ContextProvider {...props}>
		<Popover.Root open={props.state.open} onOpenChange={props.actions.setOpen}>
			{children}
		</Popover.Root>
	</ContextProvider>
)
const Root = ({
	value,
	defaultValue = null,
	onValueChange,
	children,
}: {
	value?: string | null
	defaultValue?: string | null
	onValueChange?: (value: string) => void
	children?: ReactNode
}): ReactNode => {
	const { state, actions } = usePickerState(value, defaultValue, onValueChange)
	return (
		<Provider state={state} actions={actions}>
			{children}
		</Provider>
	)
}
const Trigger: typeof Popover.Trigger = Popover.Trigger
const Content: typeof Popover.Content = Popover.Content
const Frame: typeof Combobox.Frame = Combobox.Frame
const Input: typeof Combobox.Input = Combobox.Input
const List: typeof Combobox.List = Combobox.List
const Empty: typeof Combobox.Empty = Combobox.Empty
const Group: typeof Combobox.Group = Combobox.Group
const Item: typeof Combobox.Item = Combobox.Item
const ItemIndicator: typeof Combobox.ItemIndicator = Combobox.ItemIndicator
const Value: typeof Combobox.Value = Combobox.Value
const Create: typeof Combobox.Create = Combobox.Create
export { Provider, Root, Trigger, Content, Frame, Input, List, Empty, Group, Item, ItemIndicator, Value, Create }
export { useCombobox } from './combobox'
