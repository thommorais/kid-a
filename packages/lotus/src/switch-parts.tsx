'use client'

import * as Nude from '@journ/nude/switch-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { TouchTarget } from './touch-target'

const Root = ({ className, children, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root
		{...props}
		className={cn(
			pressReset,
			'relative inline-flex h-7 w-12 shrink-0 cursor-default items-center rounded-full bg-current/20 p-1 outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky',
			'data-[state=checked]:bg-journ-coral disabled:pointer-events-none disabled:opacity-50',
			className,
		)}
	>
		<TouchTarget />
		{children}
	</Nude.Root>
)

const Thumb = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Thumb>) => (
	<Nude.Thumb
		{...props}
		className={cn(
			'pointer-events-none block size-5 rounded-full bg-journ-paper shadow-sm transition-transform data-[state=checked]:translate-x-5',
			className,
		)}
	/>
)

export { Root, Thumb }
