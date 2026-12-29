'use client'

import type { Orientation } from '@journ/fitter-happier/roving'
import { createRequiredContext } from '@journ/lift/required-context'
import { useId, type ComponentPropsWithRef, type JSX } from 'react'
import * as Collapsible from './collapsible-parts'
import { useGroupSelection, type Selection, type SelectionProps } from './lib/group-selection'
import { RovingGroup, type GroupProps } from './lib/roving-group'

type RootProps = GroupProps & SelectionProps & { disabled?: boolean; collapsible?: boolean }
type ItemProps = Omit<ComponentPropsWithRef<typeof Collapsible.Root>, 'open' | 'defaultOpen' | 'onOpenChange'> & {
	value: string
}
type TriggerProps = ComponentPropsWithRef<typeof Collapsible.Trigger> & { classNames?: { header?: string } }

const [AccordionContext, useAccordion] = createRequiredContext<
	Selection & {
		disabled: boolean
		orientation: Orientation
		collapsible: boolean
	}
>('Accordion.Root')
const [ItemContext, useItem] = createRequiredContext<{ id: string; open: boolean; disabled: boolean }>('Accordion.Item')

const Root = (props: RootProps): JSX.Element => {
	const selection = useGroupSelection(props)
	const {
		type,
		value: _value,
		defaultValue: _defaultValue,
		onValueChange: _onValueChange,
		disabled = false,
		collapsible = false,
		orientation = 'vertical',
		...group
	} = props
	return (
		<AccordionContext value={{ ...selection, disabled, orientation, collapsible: type === 'multiple' || collapsible }}>
			<RovingGroup mode='accordion' orientation={orientation} data-disabled={disabled ? '' : undefined} {...group} />
		</AccordionContext>
	)
}

const Item = ({ value, disabled = false, ...props }: ItemProps): JSX.Element => {
	const group = useAccordion()
	const id = useId()
	const open = group.values.includes(value)
	const inactive = group.disabled || disabled
	return (
		<ItemContext value={{ id, open, disabled: inactive }}>
			<Collapsible.Root
				data-slot='accordion-item'
				data-orientation={group.orientation}
				open={open}
				disabled={inactive}
				onOpenChange={next => {
					if (!inactive && (next || group.collapsible)) group.toggle(value)
				}}
				{...props}
			/>
		</ItemContext>
	)
}

const Trigger = ({ classNames, ...props }: TriggerProps): JSX.Element => {
	const { orientation, collapsible } = useAccordion()
	const { id, open, disabled } = useItem()
	return (
		<h3
			data-slot='accordion-header'
			className={classNames?.header}
			data-orientation={orientation}
			data-state={open ? 'open' : 'closed'}
			data-disabled={disabled ? '' : undefined}
		>
			<Collapsible.Trigger
				id={id}
				data-slot='accordion-trigger'
				data-roving-item=''
				data-orientation={orientation}
				aria-disabled={(open && !collapsible) || undefined}
				{...props}
			/>
		</h3>
	)
}

const Content = (props: ComponentPropsWithRef<typeof Collapsible.Content>): JSX.Element => {
	const { id } = useItem()
	const { orientation } = useAccordion()
	return (
		<Collapsible.Content
			data-slot='accordion-content'
			role='region'
			aria-labelledby={id}
			data-orientation={orientation}
			{...props}
		/>
	)
}

export { Root, Item, Trigger, Content }
