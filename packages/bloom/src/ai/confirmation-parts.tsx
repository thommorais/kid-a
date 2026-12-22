'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/confirmation-parts'
import { button } from '../button'
import { cn } from '../lib/cn'
import { TouchTarget } from '../touch-target'
import { confirmationFrame } from './lib/classes'

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn(confirmationFrame, className)} />
)

const Question: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Question {...props} className={cn('text-sm/6 font-medium', className)} />
)

const Actions: Styled<'div'> = ({ className, ...props }) => (
	<div {...props} className={cn('flex flex-wrap justify-end gap-2', className)} />
)

const Approve: typeof Nude.Approve = ({ className, children, ...props }) => (
	<Nude.Approve {...props} className={button({ tone: 'neutral', class: className })}>
		<TouchTarget>{children ?? 'Approve'}</TouchTarget>
	</Nude.Approve>
)

const Deny: typeof Nude.Deny = ({ className, children, ...props }) => (
	<Nude.Deny {...props} className={button({ tone: 'outline', class: className })}>
		<TouchTarget>{children ?? 'Deny'}</TouchTarget>
	</Nude.Deny>
)

export { Actions, Approve, Deny, Question, Root }
