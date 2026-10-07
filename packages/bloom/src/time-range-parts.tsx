'use client'

import * as Nude from '@journ/nude/time-range-parts'
import { input } from './input'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'

const Root: typeof Nude.Root = Nude.Root

const Start: Styled<typeof Nude.Start> = ({ className, ...props }) => (
	<Nude.Start {...props} className={input(cn('tabular-nums', className))} />
)

const Stop: Styled<typeof Nude.Stop> = ({ className, ...props }) => (
	<Nude.Stop {...props} className={input(cn('tabular-nums', className))} />
)

const Duration: Styled<typeof Nude.Duration> = ({ className, ...props }) => (
	<Nude.Duration {...props} className={cn(mutedText, 'tabular-nums', className)} />
)

export type { RootProps, TimeRangeValue } from '@journ/nude/time-range-parts'
import type { Styled } from '@journ/nude/styled'
export { Duration, Root, Start, Stop }
