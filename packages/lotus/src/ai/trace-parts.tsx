'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/trace-parts'
import { ChevronRight } from 'lucide-react'
import { cn } from '../lib/cn'
import { interactive } from '../lib/interactive'
import { faintBorder } from '../lib/theme'
import { solidTones } from '../lib/tones'
import { useExpand } from '../lib/use-enter'
import { TouchTarget } from '../touch-target'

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

const Disclosure: typeof Nude.Disclosure = ({ className, ...props }) => (
	<Nude.Disclosure {...props} className={cn('flex min-w-0 flex-col gap-1', className)} />
)

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex min-w-0 flex-col gap-1', className)} />
)

const Line: typeof Nude.Line = ({ className, ...props }) => (
	<Nude.Line
		{...props}
		className={cn('flex min-w-0 items-center gap-2.5 text-sm/6 data-[status=skipped]:opacity-70', className)}
	/>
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

const Trigger: Styled<typeof Nude.Trigger> = ({ className, children, ...props }) => (
	<Nude.Trigger
		{...props}
		className={cn(interactive, 'group flex w-full min-w-0 items-center gap-2 rounded-xl text-left', className)}
	>
		<TouchTarget>
			<span className='min-w-0 flex-1'>{children}</span>
			<ChevronRight className='size-3.5 shrink-0 opacity-60 transition-transform group-aria-expanded:rotate-90 motion-reduce:transition-none' />
		</TouchTarget>
	</Nude.Trigger>
)

const Content: Styled<typeof Nude.Content> = ({ className, children, ...props }) => {
	const element = useExpand<HTMLDivElement>()
	return (
		<Nude.Content ref={element} {...props} className='overflow-hidden'>
			<div className={cn('ml-2 flex min-w-0 flex-col gap-1 border-l py-1 pl-4', faintBorder, className)}>
				{children}
			</div>
		</Nude.Content>
	)
}

export { Content, Description, Disclosure, Line, Mark, Root, Title, Trigger }
