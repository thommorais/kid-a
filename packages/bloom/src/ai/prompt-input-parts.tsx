'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/prompt-input-parts'
import { button } from '../button'
import { cn } from '../lib/cn'
import { fieldText } from '../lib/text-styles'
import { surface } from '../lib/theme'
import { labelledButton } from './lib/labelled-button'

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root
		{...props}
		className={cn(
			'flex min-w-0 flex-col gap-2 rounded-bloom p-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-bloom-sky',
			surface,
			className,
		)}
	/>
)

const Textarea: typeof Nude.Textarea = ({ className, ...props }) => (
	<Nude.Textarea
		{...props}
		className={cn(
			'block min-h-12 w-full resize-none bg-transparent px-2 py-1 text-base/6 outline-none sm:text-sm/6',
			fieldText,
			className,
		)}
	/>
)

const Toolbar: Styled<'div'> = ({ className, ...props }) => (
	<div {...props} className={cn('flex flex-wrap items-center gap-2', className)} />
)

const action = button({ tone: 'neutral', class: 'ml-auto size-9 px-0' })

const Attach: typeof Nude.Attach = labelledButton(
	Nude.Attach,
	button({ tone: 'outline', class: 'size-9 px-0' }),
	'+',
	'Attach files',
)
const Submit: typeof Nude.Submit = labelledButton(Nude.Submit, action, '↑', 'Send')
const Stop: typeof Nude.Stop = labelledButton(Nude.Stop, action, '■', 'Stop')

export { Attach, Root, Stop, Submit, Textarea, Toolbar }
