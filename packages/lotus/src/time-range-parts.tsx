'use client'

import * as Nude from '@journ/nude/time-range-parts'
import type { ComponentPropsWithRef } from 'react'
import { input } from './input'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'

const Root = Nude.Root

const Start = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Start>) => (
	<Nude.Start {...props} className={input(cn('tabular-nums', className))} />
)

const Stop = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Stop>) => (
	<Nude.Stop {...props} className={input(cn('tabular-nums', className))} />
)

/** The time between start and stop. A stop before the start means the next day. */
const Duration = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Duration>) => (
	<Nude.Duration {...props} className={cn(mutedText, 'tabular-nums', className)} />
)

export { Root, Start, Stop, Duration }
export type { RootProps, TimeRangeValue } from '@journ/nude/time-range-parts'
