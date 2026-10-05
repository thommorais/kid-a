'use client'

import * as Nude from '@journ/nude/otp-input-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { fieldRing, fieldText } from './lib/text-styles'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root {...props} className={cn('flex items-center', className)} />
)

const Slot = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Slot>) => (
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

const Hidden = Nude.Hidden

export { Hidden, Root, Slot }
