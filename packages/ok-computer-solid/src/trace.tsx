import { Collapsible, type CollapsibleProps } from '@journ/nude-solid/collapsible'
import { part } from '@journ/nude-solid/part'
import type { JSX } from '@solidjs/web'
import { createContext, createSignal, omit, Show, untrack, useContext } from 'solid-js'

export type TraceStatus = 'pending' | 'running' | 'done' | 'error' | 'skipped' | 'denied'
export type DisclosureProps = {
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	class?: string
}
export type TraceProps = { children?: JSX.Element; class?: string }
export const TraceList = (props: TraceProps): JSX.Element => (
	<div class={props.class} data-slot='ok-trace'>
		{props.children}
	</div>
)

export type TraceLineProps = {
	title: JSX.Element
	description?: JSX.Element
	status?: TraceStatus
	icon?: JSX.Element
}
const marks = { pending: '○', running: '◉', done: '✓', error: '!', skipped: '–', denied: '×' }
export const TraceLine = (props: TraceLineProps): JSX.Element => (
	<span data-slot='ok-line' data-status={props.status}>
		<span class='ok-mark' aria-hidden='true'>
			{props.icon ?? (props.status ? marks[props.status] : '·')}
		</span>
		<Show when={props.status}>
			<span class='ok-sr'>{props.status} </span>
		</Show>
		<span class='ok-title'>{props.title}</span>
		<span class='ok-description'>{props.description}</span>
	</span>
)

export type TraceCollapsibleProps = TraceLineProps &
	DisclosureProps & {
		children: JSX.Element
		/** Follow changes until the reader explicitly opens or closes this line. */
		autoOpen?: boolean
	}
export const TraceCollapsible = (props: TraceCollapsibleProps): JSX.Element => {
	const [choice, setChoice] = createSignal<boolean | undefined>(untrack(() => props.defaultOpen))
	return (
		<div class={props.class} data-slot='ok-disclosure'>
			<Collapsible.Root
				open={props.open ?? choice() ?? props.autoOpen ?? false}
				onOpenChange={next => {
					if (props.open === undefined) setChoice(next)
					props.onOpenChange?.(next)
				}}
			>
				<Collapsible.Trigger class='ok-trigger'>
					<TraceLine title={props.title} status={props.status} description={props.description} icon={props.icon} />
					<span class='ok-chevron' aria-hidden='true' />
				</Collapsible.Trigger>
				<Collapsible.Content class='ok-detail'>{props.children}</Collapsible.Content>
			</Collapsible.Root>
		</div>
	)
}

const visuallyHidden =
	'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0'

type TraceLineContextValue = { state: { readonly status: TraceStatus | undefined } }
const LineContext = createContext<TraceLineContextValue>({ state: { status: undefined } })
export const useTraceLine = (): TraceLineContextValue => useContext(LineContext)

type LineProps = JSX.HTMLAttributes<HTMLDivElement> & { status?: TraceStatus }
const Line = (props: LineProps): JSX.Element => (
	<LineContext
		value={{
			state: {
				get status() {
					return props.status
				},
			},
		}}
	>
		<div {...omit(props, 'status', 'children')} data-slot='trace-line' data-status={props.status}>
			<Show when={props.status}>
				<span data-slot='trace-status' style={visuallyHidden}>
					{props.status}
				</span>
			</Show>
			{props.children}
		</div>
	</LineContext>
)

type DisclosureRootProps = CollapsibleProps & {
	/** Open while true, until the reader opens or closes the disclosure. */
	autoOpen?: boolean
}
const Disclosure = (props: DisclosureRootProps): JSX.Element => {
	const [choice, setChoice] = createSignal<boolean | undefined>(untrack(() => props.defaultOpen))
	return (
		<Collapsible.Root
			open={props.open ?? choice() ?? props.autoOpen ?? false}
			disabled={props.disabled}
			onOpenChange={next => {
				if (props.open === undefined) setChoice(next)
				props.onOpenChange?.(next)
			}}
		>
			{props.children}
		</Collapsible.Root>
	)
}

export const Trace = {
	Root: part('div', 'trace'),
	Line,
	Mark: part('span', 'trace-mark', { 'aria-hidden': 'true' }),
	Title: part('span', 'trace-title'),
	Description: part('span', 'trace-description'),
	Disclosure,
	Frame: Collapsible.Frame,
	Trigger: Collapsible.Trigger,
	Content: Collapsible.Content,
}
export type { DisclosureRootProps as TraceDisclosureProps, LineProps as TraceLineRootProps, TraceLineContextValue }
