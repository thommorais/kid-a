'use client'

import * as RadixSelect from '@radix-ui/react-select'
import type { ComponentPropsWithRef, JSX, ReactNode } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: typeof RadixSelect.Root = RadixSelect.Root
const Group: typeof RadixSelect.Group = RadixSelect.Group
const Value: typeof RadixSelect.Value = RadixSelect.Value

type TriggerProps = ComponentPropsWithRef<typeof RadixSelect.Trigger> & {
	/** Rendered after the value, hidden from assistive tech. */
	icon?: ReactNode
}

const Trigger = ({ icon, children, ...props }: TriggerProps): JSX.Element => (
	<RadixSelect.Trigger data-slot='select-trigger' {...props}>
		{children}
		{icon && <RadixSelect.Icon data-slot='select-icon'>{icon}</RadixSelect.Icon>}
	</RadixSelect.Trigger>
)

type ContentProps = ComponentPropsWithRef<typeof RadixSelect.Content> & {
	classNames?: { viewport?: string }
}

const Content = ({ classNames, children, position = 'popper', ...props }: ContentProps): JSX.Element => (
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

const Item = ({ indicator, children, ...props }: ItemProps): JSX.Element => (
	<RadixSelect.Item data-slot='select-item' {...props}>
		<RadixSelect.ItemText>{children}</RadixSelect.ItemText>
		{indicator && <RadixSelect.ItemIndicator data-slot='select-item-indicator'>{indicator}</RadixSelect.ItemIndicator>}
	</RadixSelect.Item>
)

const Label: Styled<typeof RadixSelect.Label> = part(RadixSelect.Label, 'select-label')
const Separator: Styled<typeof RadixSelect.Separator> = part(RadixSelect.Separator, 'select-separator')

export { Root, Group, Value, Trigger, Content, Item, Label, Separator }
