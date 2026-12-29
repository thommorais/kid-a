'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/stack-trace-parts'
import { cn } from '../lib/cn'
import { lineTrigger } from './lib/line-parts'
import { styledContent, styledRoot, type ContentPart, type TriggerPart } from './lib/shell'

const Root: typeof Nude.Root = styledRoot(Nude.Root)
const Trigger: TriggerPart = lineTrigger(Nude.Trigger, () => {
	const { state } = Nude.useStackTrace()
	return { status: state.status, title: state.message, code: true }
})
const Content: ContentPart = styledContent(Nude.Content)

const Details: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Details {...props} className={cn('font-mono text-xs/5 whitespace-pre-wrap opacity-70', className)} />
)

const Frame: typeof Nude.Frame = ({ className, ...props }) => (
	<Nude.Frame
		{...props}
		className={cn(
			'truncate font-mono text-xs/5 data-external:opacity-70 [&_a]:underline-offset-2 [&_a]:hover:underline',
			className,
		)}
	/>
)

export { Content, Details, Frame, Root, Trigger }
