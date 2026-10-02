'use client'

import * as Nude from '@journ/nude/tabs-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { controlSize, selectedWhenActive } from './lib/text-styles'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root {...props} className={cn('flex flex-col gap-4', className)} />
)

const List = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.List>) => (
	<Nude.List {...props} className={cn('flex items-center gap-1 rounded-full bg-current/10 p-1.5', className)} />
)

const Trigger = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Trigger>) => (
	<Nude.Trigger
		{...props}
		className={cn(
			pressReset,
			controlSize,
			'flex-1 cursor-default rounded-full px-4 font-medium outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky',
			selectedWhenActive,
			'disabled:pointer-events-none disabled:opacity-50',
			className,
		)}
	/>
)

const Content = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Content>) => (
	<Nude.Content
		{...props}
		className={cn('outline-none focus-visible:outline-2 focus-visible:outline-journ-sky', className)}
	/>
)

export { Root, List, Trigger, Content }
