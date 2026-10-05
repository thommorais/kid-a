'use client'

import * as Nude from '@journ/nude/field-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root {...props} className={cn('flex flex-col gap-2', className)} />
)

const Label = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Label>) => (
	<Nude.Label {...props} className={cn('text-base/6 font-medium sm:text-sm/6', className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

const FieldError = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Error {...props} className={cn('text-sm/5 font-medium text-bloom-coral', className)} />
)

const Control = Nude.Control

export { Control, Description, FieldError as Error, Label, Root }
