'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Divider } from './divider'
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

const Separator: Styled<typeof Divider> = props => {
	const { orientation } = useButtonGroup()

	return (
		<Divider
			data-slot='button-group-separator'
			decorative
			orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
			{...props}
		/>
	)
}

export { Root, Text, Separator }
export type { RootProps }
