'use client'

import * as Nude from '@journ/nude/slider-parts'
import { cn } from './lib/cn'
import { neutralFill } from './lib/theme'
import { TouchTarget } from './touch-target'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root
		{...props}
		className={cn('relative flex h-6 w-full touch-none items-center select-none data-disabled:opacity-50', className)}
	/>
)

const Track: Styled<typeof Nude.Track> = ({ className, ...props }) => (
	<Nude.Track {...props} className={cn('relative h-2 grow rounded-full bg-current/15', className)} />
)

const Range: Styled<typeof Nude.Range> = ({ className, ...props }) => (
	<Nude.Range {...props} className={cn('absolute h-full rounded-full bg-journ-coral', className)} />
)

const Thumb: Styled<typeof Nude.Thumb> = ({ className, ...props }) => (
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

export { Range, Root, Thumb, Track }
