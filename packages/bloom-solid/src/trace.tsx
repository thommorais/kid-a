import { Trace as Nude, useTraceLine, type TraceStatus } from '@journ/ok-computer-solid/trace'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { traceLine } from './lib/ai-classes.js'
import { cn } from './lib/cn.js'
import { styledContent, styledTrigger } from './lib/trace-parts.jsx'

const glyphs: Record<TraceStatus, string> = {
	pending: '○',
	running: '◉',
	done: '✓',
	error: '!',
	skipped: '–',
	denied: '×',
}
const statusText: Record<TraceStatus, string> = {
	pending: 'opacity-60',
	running:
		'text-bloom-indigo motion-safe:animate-[pulse_3s_ease-in-out_infinite] motion-safe:in-[[data-slot=collapsible-content][data-status=running]]:animate-none',
	done: 'opacity-60',
	error: 'text-bloom-coral',
	skipped: 'opacity-40',
	denied: 'text-bloom-coral',
}

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...omit(props, 'class')} class={cn('flex min-w-0 flex-col gap-1', props.class)} />
)
const Line = (props: ComponentProps<typeof Nude.Line>): JSX.Element => (
	<Nude.Line {...omit(props, 'class')} class={cn(traceLine, props.class)} />
)
const Mark = (props: ComponentProps<typeof Nude.Mark>): JSX.Element => {
	const context = useTraceLine()
	const status = () => context.state.status
	return (
		<Nude.Mark
			{...omit(props, 'class', 'children')}
			class={cn('w-4 shrink-0 text-center font-mono text-xs/6', status() && statusText[status()!], props.class)}
		>
			<Show when={props.children} fallback={status() ? glyphs[status()!] : '·'}>
				{props.children}
			</Show>
		</Nude.Mark>
	)
}
const Title = (props: ComponentProps<typeof Nude.Title>): JSX.Element => (
	<Nude.Title {...omit(props, 'class')} class={cn('min-w-0 truncate', props.class)} />
)
const Description = (props: ComponentProps<typeof Nude.Description>): JSX.Element => (
	<Nude.Description
		{...omit(props, 'class')}
		class={cn('shrink-0 font-mono text-xs/6 tabular-nums opacity-60', props.class)}
	/>
)
const Trigger = styledTrigger(Nude.Trigger)
const Content = styledContent(Nude.Content)

const Trace = {
	Root,
	Line,
	Mark,
	Title,
	Description,
	Disclosure: Nude.Disclosure,
	Frame: Nude.Frame,
	Trigger,
	Content,
}

export { Trace, useTraceLine }
export type { TraceStatus, TraceDisclosureProps, TraceLineContextValue } from '@journ/ok-computer-solid/trace'
