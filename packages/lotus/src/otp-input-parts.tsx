'use client'

import * as Nude from '@journ/nude/otp-input-parts'
import { cn } from './lib/cn'
import { fieldRing, fieldText } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex items-center gap-2', className)} />
)

const Slot: Styled<typeof Nude.Slot> = ({ className, ...props }) => (
	<Nude.Slot
		{...props}
		className={cn(
			fieldText,
			fieldRing,
			'size-12 rounded-2xl bg-current/10 text-center font-mono text-xl tabular-nums',
			className,
		)}
	/>
)

const Hidden: typeof Nude.Hidden = Nude.Hidden

export { Hidden, Root, Slot }
