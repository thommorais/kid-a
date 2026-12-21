import { Trace as Nude, useTraceLine, type TraceStatus } from '@journ/ok-computer-solid/trace'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { cn } from './lib/cn.js'
import { ChevronRight } from './lib/icons.jsx'
import { interactive } from './lib/interactive.js'
import { createMotion, expand } from './lib/motion.js'
import { line } from './lib/theme.js'
import { TouchTarget } from './touch-target.jsx'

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
	running: 'text-bloom-indigo motion-safe:animate-pulse',
	done: 'opacity-60',
	error: 'text-bloom-coral',
	skipped: 'opacity-40',
	denied: 'text-bloom-coral',
}

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...omit(props, 'class')} class={cn('flex min-w-0 flex-col gap-1', props.class)} />
)
const Line = (props: ComponentProps<typeof Nude.Line>): JSX.Element => (
	<Nude.Line
		{...omit(props, 'class')}
		class={cn('flex min-w-0 items-baseline gap-2 text-sm/6 data-[status=skipped]:opacity-60', props.class)}
	/>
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
const Trigger = (props: ComponentProps<typeof Nude.Trigger>): JSX.Element => (
	<Nude.Trigger
		{...omit(props, 'class', 'children')}
		class={cn(interactive, 'group flex w-full min-w-0 items-center gap-2 rounded-bloom text-left', props.class)}
	>
		<TouchTarget>
			<span class='min-w-0 flex-1'>{props.children}</span>
			<ChevronRight class='size-3.5 shrink-0 opacity-60 transition-transform group-aria-expanded:rotate-90 motion-reduce:transition-none' />
		</TouchTarget>
	</Nude.Trigger>
)
const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const motion = createMotion(expand)
	return (
		<Nude.Content {...omit(props, 'class', 'children')} ref={[props.ref, motion]} class='overflow-hidden'>
			<div class={cn('ml-2 flex min-w-0 flex-col gap-1 border-l py-1 pl-4', line, props.class)}>{props.children}</div>
		</Nude.Content>
	)
}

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
