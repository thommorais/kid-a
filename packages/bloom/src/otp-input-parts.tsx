'use client'

import * as Nude from '@journ/nude/otp-input-parts'
import { cn } from './lib/cn'
import { fieldRing, fieldText } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex items-center', className)} />
)

const Slot: Styled<typeof Nude.Slot> = ({ className, ...props }) => (
	<Nude.Slot
		{...props}
		className={cn(
			fieldText,
			fieldRing,
			'relative size-14 border-y border-r border-current/15 bg-transparent text-center font-mono text-2xl tabular-nums first:border-l focus-visible:z-10',
			className,
		)}
	/>
)

const Hidden: typeof Nude.Hidden = Nude.Hidden

export { Hidden, Root, Slot }
