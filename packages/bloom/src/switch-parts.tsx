'use client'

import * as Nude from '@journ/nude/switch-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { canvasFill, trackFill } from './lib/theme'
import { TouchTarget } from './touch-target'

const Root = ({ className, children, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root
		{...props}
		className={cn(
			pressReset,
			trackFill,
			'relative inline-flex h-6 w-11 shrink-0 cursor-default items-center rounded-full p-0.5 outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky',
			'data-[state=checked]:bg-current disabled:pointer-events-none disabled:opacity-50',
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
			canvasFill,
			'pointer-events-none block size-5 rounded-full transition-transform data-[state=checked]:translate-x-5',
			className,
		)}
	/>
)

export { Root, Thumb }
