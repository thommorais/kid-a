import type { TraceStatus } from '@journ/ok-computer-core/rules'
import { Collapsible, type CollapsibleProps } from '@journ/nude-solid/collapsible'
import { part } from '@journ/nude-solid/part'
import type { JSX } from '@solidjs/web'
import { createContext, createSignal, omit, Show, untrack, useContext } from 'solid-js'

const visuallyHidden =
	'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0'

type TraceLineContextValue = { state: { readonly status: TraceStatus | undefined } }
const LineContext = createContext<TraceLineContextValue>({ state: { status: undefined } })
const useTraceLine = (): TraceLineContextValue => useContext(LineContext)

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

const Trace = {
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
export { Trace, useTraceLine }
export type { TraceStatus }
export type { DisclosureRootProps as TraceDisclosureProps, LineProps as TraceLineRootProps, TraceLineContextValue }
