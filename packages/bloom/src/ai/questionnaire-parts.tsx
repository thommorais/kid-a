'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/questionnaire-parts'
import { button } from '../button'
import { cn } from '../lib/cn'
import { confirmationFrame } from './lib/classes'
import { labelledButton } from './lib/labelled-button'

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn(confirmationFrame, 'gap-4', className)} />
)

const Question: typeof Nude.Question = ({ className, ...props }) => (
	<Nude.Question {...props} className={cn('flex min-w-0 flex-col gap-1.5', className)} />
)

const Legend: Styled<'legend'> = ({ className, ...props }) => (
	<Nude.Legend {...props} className={cn('mb-1 text-sm/6 font-medium', className)} />
)

const Option: typeof Nude.Option = ({ className, ...props }) => (
	<Nude.Option {...props} className={cn('flex items-center gap-2 text-sm/6', className)} />
)

const Submit: typeof Nude.Submit = labelledButton(Nude.Submit, button({ tone: 'neutral', class: 'self-end' }), 'Submit')

export { Legend, Option, Question, Root, Submit }
