'use client'

import * as Nude from '@journ/nude/slider-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { TouchTarget } from './touch-target'
import { neutralFill } from './lib/theme'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root
		{...props}
		className={cn('relative flex h-6 w-full touch-none items-center select-none data-[disabled]:opacity-50', className)}
	/>
)

const Track = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Track>) => (
	<Nude.Track {...props} className={cn('relative h-2 grow rounded-full bg-current/15', className)} />
)

const Range = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Range>) => (
	<Nude.Range {...props} className={cn('absolute h-full rounded-full bg-journ-coral', className)} />
)

/** Render one thumb per value. */
const Thumb = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Thumb>) => (
	<Nude.Thumb
		{...props}
		className={cn(
			neutralFill,
			'relative block size-6 rounded-full shadow-sm outline-none transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky active:scale-[0.96]',
			className,
		)}
	>
		<TouchTarget />
	</Nude.Thumb>
)

export { Root, Track, Range, Thumb }
