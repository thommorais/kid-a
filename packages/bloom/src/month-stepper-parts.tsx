'use client'

import * as Nude from '@journ/nude/month-stepper-parts'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { JSX } from 'react'
import type { IconButtonProps } from './icon-button'
import { cn } from './lib/cn'
import { stepButton } from './step-button'
import { displayHeading } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

/** Always reports the first day of the month. */
const Root = ({ className, ...props }: Nude.RootProps): JSX.Element => (
	<Nude.Root {...props} className={cn('inline-flex items-center gap-2', className)} />
)

const Previous = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => (
	<Nude.Previous {...props} {...stepButton(ChevronLeft, { tone, size, className, children })} />
)

const Next = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => (
	<Nude.Next {...props} {...stepButton(ChevronRight, { tone, size, className, children })} />
)

const Label: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Label {...props} className={cn(displayHeading, 'min-w-36 text-center tabular-nums', className)} />
)

export { Root, Previous, Label, Next }
