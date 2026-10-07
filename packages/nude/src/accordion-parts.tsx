'use client'

import * as RadixAccordion from '@radix-ui/react-accordion'
import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: typeof RadixAccordion.Root = RadixAccordion.Root
const Item: Styled<typeof RadixAccordion.Item> = part(RadixAccordion.Item, 'accordion-item')
const Content: Styled<typeof RadixAccordion.Content> = part(RadixAccordion.Content, 'accordion-content')

type TriggerProps = ComponentPropsWithRef<typeof RadixAccordion.Trigger> & {
	classNames?: { header?: string }
}

/** Wrapped in a heading, as the accordion pattern requires. */
const Trigger = ({ classNames, ...props }: TriggerProps): JSX.Element => (
	<RadixAccordion.Header data-slot='accordion-header' className={classNames?.header}>
		<RadixAccordion.Trigger data-slot='accordion-trigger' {...props} />
	</RadixAccordion.Header>
)

export { Root, Item, Trigger, Content }
