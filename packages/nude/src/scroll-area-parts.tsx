'use client'

import * as RadixScrollArea from '@radix-ui/react-scroll-area'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { part } from './lib/part'

const Root = part(RadixScrollArea.Root, 'scroll-area', { type: 'hover' })
const Viewport = part(RadixScrollArea.Viewport, 'scroll-area-viewport')

type ScrollbarProps = Omit<ComponentPropsWithRef<typeof RadixScrollArea.Scrollbar>, 'children'> & {
	classNames?: { thumb?: string }
	/** Rendered inside the thumb. */
	children?: ReactNode
}

/** Draws its own thumb. */
const Scrollbar = ({ classNames, children, ...props }: ScrollbarProps) => (
	<RadixScrollArea.Scrollbar data-slot='scroll-area-scrollbar' orientation='vertical' {...props}>
		<RadixScrollArea.Thumb data-slot='scroll-area-thumb' className={classNames?.thumb}>
			{children}
		</RadixScrollArea.Thumb>
	</RadixScrollArea.Scrollbar>
)

const Corner = RadixScrollArea.Corner

export { Root, Viewport, Scrollbar, Corner }
