'use client'

import * as Nude from '@journ/nude/scroll-area-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { TouchTarget } from './touch-target'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root {...props} className={cn('relative overflow-hidden', className)} />
)

const Viewport = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Viewport>) => (
	<Nude.Viewport
		{...props}
		className={cn(
			'size-full rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:outline-journ-sky',
			className,
		)}
	/>
)

/** Draws its own thumb, so it needs no child. */
const Scrollbar = ({
	className,
	...props
}: Omit<ComponentPropsWithRef<typeof Nude.Scrollbar>, 'classNames' | 'children'>) => (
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

const Corner = Nude.Corner

export { Root, Viewport, Scrollbar, Corner }
