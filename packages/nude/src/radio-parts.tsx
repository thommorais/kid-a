'use client'

import * as RadixRadio from '@radix-ui/react-radio-group'
import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'

const Group = part(RadixRadio.Root, 'radio-group')

type ItemProps = ComponentPropsWithRef<typeof RadixRadio.Item> & {
	classNames?: { indicator?: string }
}

/** Renders its own indicator after any children. */
const Item = ({ classNames, children, ...props }: ItemProps) => (
	<RadixRadio.Item data-slot='radio' {...props}>
		{children}
		<RadixRadio.Indicator data-slot='radio-indicator' className={classNames?.indicator} />
	</RadixRadio.Item>
)

export { Group, Item }
