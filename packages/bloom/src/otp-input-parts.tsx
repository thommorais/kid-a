'use client'

import * as Nude from '@journ/nude/otp-input-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { fieldRing, fieldText } from './lib/text-styles'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root {...props} className={cn('flex items-center gap-2', className)} />
)

const Slot = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Slot>) => (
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

const Hidden = Nude.Hidden

export { Hidden, Root, Slot }
