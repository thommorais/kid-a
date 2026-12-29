'use client'

import * as Area from './lib/scroll-area'
import type { ComponentPropsWithRef, JSX, ReactNode } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<typeof Area.Root> = part(Area.Root, 'scroll-area', { type: 'hover' })
const Viewport: Styled<typeof Area.Viewport> = part(Area.Viewport, 'scroll-area-viewport')

type ScrollbarProps = Omit<ComponentPropsWithRef<typeof Area.Scrollbar>, 'children'> & {
	classNames?: { thumb?: string }
	/** Rendered inside the thumb. */
	children?: ReactNode
}

/** Draws its own thumb. */
const Scrollbar = ({ classNames, children, ...props }: ScrollbarProps): JSX.Element => (
	<Area.Scrollbar data-slot='scroll-area-scrollbar' orientation='vertical' {...props}>
		<Area.Thumb data-slot='scroll-area-thumb' className={classNames?.thumb}>
			{children}
		</Area.Thumb>
	</Area.Scrollbar>
)

const Corner: typeof Area.Corner = Area.Corner

export { Root, Viewport, Scrollbar, Corner }
