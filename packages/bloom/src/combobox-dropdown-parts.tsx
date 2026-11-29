'use client'

import { Provider, Root } from '@journ/nude/combobox-dropdown-parts'
import { Combobox } from './combobox'
import { Popover } from './popover'
import type { ComponentPropsWithRef, JSX } from 'react'
import { button, buttonContent, type ButtonProps } from './button'
import { cn } from './lib/cn'

type TriggerProps = ComponentPropsWithRef<typeof Popover.Trigger> & Pick<ButtonProps, 'tone' | 'size'>
const Trigger = ({ asChild, tone = 'field', size, className, children, ...props }: TriggerProps): JSX.Element =>
	asChild ? (
		<Popover.Trigger {...props} asChild className={className}>
			{children}
		</Popover.Trigger>
	) : (
		<Popover.Trigger {...props} className={button({ tone, size, class: cn('w-full justify-between', className) })}>
			{buttonContent(children)}
		</Popover.Trigger>
	)

const Content = ({ className, ...props }: ComponentPropsWithRef<typeof Popover.Content>): JSX.Element => (
	<Popover.Content
		align='start'
		{...props}
		className={cn('w-(--radix-popover-trigger-width) min-w-56 max-w-[calc(100vw-2rem)]', className)}
	/>
)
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
