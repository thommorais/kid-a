'use client'

import * as Nude from '@journ/nude/field-parts'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex flex-col gap-2', className)} />
)

const Label: Styled<typeof Nude.Label> = ({ className, ...props }) => (
	<Nude.Label {...props} className={cn('text-base/6 font-medium sm:text-sm/6', className)} />
)

const Description: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

const FieldError: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Error {...props} className={cn('text-sm/5 font-medium text-bloom-coral', className)} />
)

const Control: typeof Nude.Control = Nude.Control

export { Control, Description, FieldError as Error, Label, Root }
