'use client'

import * as RadixAccordion from '@radix-ui/react-accordion'
import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'

const Root = RadixAccordion.Root
const Item = part(RadixAccordion.Item, 'accordion-item')
const Content = part(RadixAccordion.Content, 'accordion-content')

type TriggerProps = ComponentPropsWithRef<typeof RadixAccordion.Trigger> & {
	classNames?: { header?: string }
}

/** Wrapped in a heading, as the accordion pattern requires. */
const Trigger = ({ classNames, ...props }: TriggerProps) => (
	<RadixAccordion.Header data-slot='accordion-header' className={classNames?.header}>
		<RadixAccordion.Trigger data-slot='accordion-trigger' {...props} />
	</RadixAccordion.Header>
)

export { Root, Item, Trigger, Content }
