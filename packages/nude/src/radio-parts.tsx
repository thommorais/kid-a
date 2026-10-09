'use client'

import * as RadixRadio from '@radix-ui/react-radio-group'
import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

const Group: Styled<typeof RadixRadio.Root> = part(RadixRadio.Root, 'radio-group')

type ItemProps = ComponentPropsWithRef<typeof RadixRadio.Item> & {
	classNames?: { indicator?: string }
}

/** Renders its own indicator after any children. */
const Item = ({ classNames, children, ...props }: ItemProps): JSX.Element => (
	<RadixRadio.Item data-slot='radio' {...props}>
		{children}
		<RadixRadio.Indicator data-slot='radio-indicator' className={classNames?.indicator} />
	</RadixRadio.Item>
)

const Card: Styled<typeof RadixRadio.Item> = part(RadixRadio.Item, 'radio-card')

const CardIndicator: Styled<typeof RadixRadio.Indicator> = part(RadixRadio.Indicator, 'radio-card-indicator')

export { Card, CardIndicator, Group, Item }
