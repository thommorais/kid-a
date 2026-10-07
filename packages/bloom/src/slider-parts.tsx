'use client'

import * as Nude from '@journ/nude/slider-parts'
import { cn } from './lib/cn'
import { canvasFill } from './lib/theme'
import { TouchTarget } from './touch-target'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root
		{...props}
		className={cn('relative flex h-6 w-full touch-none items-center select-none data-disabled:opacity-50', className)}
	/>
)

const Track: Styled<typeof Nude.Track> = ({ className, ...props }) => (
	<Nude.Track {...props} className={cn('relative h-2 grow overflow-hidden rounded-full bg-current/10', className)} />
)

const Range: Styled<typeof Nude.Range> = ({ className, ...props }) => (
	<Nude.Range {...props} className={cn('absolute h-full bg-current', className)} />
)

const Thumb: Styled<typeof Nude.Thumb> = ({ className, ...props }) => (
	<Nude.Thumb
		{...props}
		className={cn(
			canvasFill,
			'relative block size-5 rounded-full border-2 border-current outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky',
			className,
		)}
	>
		<TouchTarget />
	</Nude.Thumb>
)

export { Range, Root, Thumb, Track }
