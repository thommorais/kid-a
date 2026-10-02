'use client'

import * as RadixSelect from '@radix-ui/react-select'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { part } from './lib/part'

const Root = RadixSelect.Root
const Group = RadixSelect.Group
const Value = RadixSelect.Value

type TriggerProps = ComponentPropsWithRef<typeof RadixSelect.Trigger> & {
	/** Rendered after the value, hidden from assistive tech. */
	icon?: ReactNode
}

const Trigger = ({ icon, children, ...props }: TriggerProps) => (
	<RadixSelect.Trigger data-slot='select-trigger' {...props}>
		{children}
		{icon && <RadixSelect.Icon data-slot='select-icon'>{icon}</RadixSelect.Icon>}
	</RadixSelect.Trigger>
)

type ContentProps = ComponentPropsWithRef<typeof RadixSelect.Content> & {
	classNames?: { viewport?: string }
}

const Content = ({ classNames, children, position = 'popper', ...props }: ContentProps) => (
	<RadixSelect.Portal>
		<RadixSelect.Content data-slot='select-content' position={position} {...props}>
			<RadixSelect.Viewport data-slot='select-viewport' className={classNames?.viewport}>
				{children}
			</RadixSelect.Viewport>
		</RadixSelect.Content>
	</RadixSelect.Portal>
)

type ItemProps = ComponentPropsWithRef<typeof RadixSelect.Item> & {
	/** Shown while the item is the selected one. */
	indicator?: ReactNode
}

const Item = ({ indicator, children, ...props }: ItemProps) => (
	<RadixSelect.Item data-slot='select-item' {...props}>
		<RadixSelect.ItemText>{children}</RadixSelect.ItemText>
		{indicator && <RadixSelect.ItemIndicator data-slot='select-item-indicator'>{indicator}</RadixSelect.ItemIndicator>}
	</RadixSelect.Item>
)

const Label = part(RadixSelect.Label, 'select-label')
const Separator = part(RadixSelect.Separator, 'select-separator')

export { Root, Group, Value, Trigger, Content, Item, Label, Separator }
