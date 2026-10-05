'use client'

import * as Nude from '@journ/nude/slider-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { neutralFill } from './lib/theme'
import { TouchTarget } from './touch-target'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root
		{...props}
		className={cn('relative flex h-6 w-full touch-none items-center select-none data-disabled:opacity-50', className)}
	/>
)

const Track = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Track>) => (
	<Nude.Track {...props} className={cn('relative h-2 grow rounded-full bg-current/15', className)} />
)

const Range = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Range>) => (
	<Nude.Range {...props} className={cn('absolute h-full rounded-full bg-bloom-coral', className)} />
)

const Thumb = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Thumb>) => (
	<Nude.Thumb
		{...props}
		className={cn(
			neutralFill,
			'relative block size-6 rounded-full shadow-sm outline-none transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky active:scale-[0.96]',
			className,
		)}
	>
		<TouchTarget />
	</Nude.Thumb>
)

export { Range, Root, Thumb, Track }
