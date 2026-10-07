'use client'

import * as RadixScrollArea from '@radix-ui/react-scroll-area'
import type { ComponentPropsWithRef, JSX, ReactNode } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<typeof RadixScrollArea.Root> = part(RadixScrollArea.Root, 'scroll-area', { type: 'hover' })
const Viewport: Styled<typeof RadixScrollArea.Viewport> = part(RadixScrollArea.Viewport, 'scroll-area-viewport')

type ScrollbarProps = Omit<ComponentPropsWithRef<typeof RadixScrollArea.Scrollbar>, 'children'> & {
	classNames?: { thumb?: string }
	/** Rendered inside the thumb. */
	children?: ReactNode
}

/** Draws its own thumb. */
const Scrollbar = ({ classNames, children, ...props }: ScrollbarProps): JSX.Element => (
	<RadixScrollArea.Scrollbar data-slot='scroll-area-scrollbar' orientation='vertical' {...props}>
		<RadixScrollArea.Thumb data-slot='scroll-area-thumb' className={classNames?.thumb}>
			{children}
		</RadixScrollArea.Thumb>
	</RadixScrollArea.Scrollbar>
)

const Corner: typeof RadixScrollArea.Corner = RadixScrollArea.Corner

export { Root, Viewport, Scrollbar, Corner }
