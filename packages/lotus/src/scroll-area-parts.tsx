'use client'

import * as Nude from '@journ/nude/scroll-area-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { TouchTarget } from './touch-target'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('relative overflow-hidden', className)} />
)

const Viewport: Styled<typeof Nude.Viewport> = ({ className, ...props }) => (
	<Nude.Viewport
		{...props}
		className={cn(
			'size-full rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:outline-journ-sky',
			className,
		)}
	/>
)

const Scrollbar = ({
	className,
	...props
}: Omit<ComponentPropsWithRef<typeof Nude.Scrollbar>, 'classNames' | 'children'>): JSX.Element => (
	<Nude.Scrollbar
		{...props}
		classNames={{ thumb: 'relative flex-1 rounded-full bg-current/30 transition-colors hover:bg-current/50' }}
		className={cn(
			'flex touch-none p-0.5 transition-opacity select-none data-[state=hidden]:opacity-0 data-[state=visible]:opacity-100',
			'data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-2.5',
			className,
		)}
	>
		<TouchTarget />
	</Nude.Scrollbar>
)

const Corner: typeof Nude.Corner = Nude.Corner

export { Corner, Root, Scrollbar, Viewport }
