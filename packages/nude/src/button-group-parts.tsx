'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import * as RadixSeparator from '@radix-ui/react-separator'
import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

type Orientation = 'horizontal' | 'vertical'

const [ButtonGroupContext, useButtonGroup] = createRequiredContext<{ orientation: Orientation }>('ButtonGroup.Root')

type RootProps = ComponentPropsWithRef<'div'> & { orientation?: Orientation }

const Root = ({ orientation = 'horizontal', ...props }: RootProps): JSX.Element => (
	<ButtonGroupContext value={{ orientation }}>
		<div data-slot='button-group' role='group' data-orientation={orientation} {...props} />
	</ButtonGroupContext>
)

const Text: Styled<'div'> = part('div', 'button-group-text')

/** Runs across the group: vertical in a horizontal group, horizontal in a vertical one. */
const Separator: Styled<typeof RadixSeparator.Root> = props => {
	const { orientation } = useButtonGroup()

	return (
		<RadixSeparator.Root
			data-slot='button-group-separator'
			decorative
			orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
			{...props}
		/>
	)
}

export { Root, Text, Separator }
export type { RootProps }
