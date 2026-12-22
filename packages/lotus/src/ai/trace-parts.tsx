'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/trace-parts'
import { cn } from '../lib/cn'
import { solidTones } from '../lib/tones'
import { stack, traceLine } from './lib/classes'
import { styledContent, styledRoot, styledTrigger } from './lib/shell'

const glyphs: Record<Nude.TraceStatus, string> = {
	pending: '',
	running: '',
	done: '✓',
	error: '!',
	skipped: '–',
	denied: '×',
}
const marks: Record<Nude.TraceStatus, string> = {
	pending: 'ring-1 ring-current/30',
	running: `${solidTones.indigo} motion-safe:animate-[pulse_3s_ease-in-out_infinite] motion-safe:in-[[data-slot=collapsible-content][data-status=running]]:animate-none`,
	done: solidTones.mint,
	error: solidTones.coral,
	skipped: 'ring-1 ring-current/20 opacity-60',
	denied: solidTones.coral,
}

const Disclosure: typeof Nude.Disclosure = styledRoot(Nude.Disclosure)

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn(stack, className)} />
)

const Line: typeof Nude.Line = ({ className, ...props }) => (
	<Nude.Line {...props} className={cn(traceLine, className)} />
)

const Mark: Styled<typeof Nude.Mark> = ({ className, children, ...props }) => {
	const { status } = Nude.useTraceLine().state
	return (
		<Nude.Mark
			{...props}
			className={cn(
				'inline-flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-xs/none',
				status && marks[status],
				className,
			)}
		>
			{children ?? (status ? glyphs[status] : '·')}
		</Nude.Mark>
	)
}

const Title: Styled<typeof Nude.Title> = ({ className, ...props }) => (
	<Nude.Title {...props} className={cn('min-w-0 truncate', className)} />
)

const Description: Styled<typeof Nude.Description> = ({ className, ...props }) => (
	<Nude.Description
		{...props}
		className={cn('shrink-0 font-mono text-xs/6 tracking-wide uppercase tabular-nums opacity-70', className)}
	/>
)

const Trigger: Styled<typeof Nude.Trigger> = styledTrigger(Nude.Trigger)
const Content: Styled<typeof Nude.Content> = styledContent(Nude.Content)

export { Content, Description, Disclosure, Line, Mark, Root, Title, Trigger }
