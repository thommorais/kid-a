'use client'

import * as Collapsible from '@journ/nude/collapsible-parts'
import { part } from '@journ/nude/lib/part'
import type { Styled } from '@journ/nude/styled'
import {
	createContext,
	use,
	useState,
	type ComponentPropsWithRef,
	type Context,
	type CSSProperties,
	type JSX,
} from 'react'

type TraceStatus = 'pending' | 'running' | 'done' | 'error' | 'skipped' | 'denied'
type TraceLineContextValue = { state: { status: TraceStatus | undefined } }

const LineContext: Context<TraceLineContextValue> = createContext<TraceLineContextValue>({
	state: { status: undefined },
})
const useTraceLine = (): TraceLineContextValue => use(LineContext)

const visuallyHidden: CSSProperties = {
	position: 'absolute',
	width: 1,
	height: 1,
	padding: 0,
	margin: -1,
	overflow: 'hidden',
	clip: 'rect(0, 0, 0, 0)',
	whiteSpace: 'nowrap',
	borderWidth: 0,
}

type LineProps = ComponentPropsWithRef<'div'> & { status?: TraceStatus }

const Line = ({ status, children, ...props }: LineProps): JSX.Element => (
	<LineContext value={{ state: { status } }}>
		<div data-slot='trace-line' data-status={status} {...props}>
			{status && (
				<span data-slot='trace-status' style={visuallyHidden}>
					{status}
				</span>
			)}
			{children}
		</div>
	</LineContext>
)

type DisclosureProps = ComponentPropsWithRef<typeof Collapsible.Root> & {
	/** Open while true, until the reader opens or closes the disclosure. */
	autoOpen?: boolean
}

const Disclosure = ({ open, defaultOpen, autoOpen = false, onOpenChange, ...props }: DisclosureProps): JSX.Element => {
	const [choice, setChoice] = useState(defaultOpen)
	return (
		<Collapsible.Root
			data-slot='collapsible'
			{...props}
			open={open ?? choice ?? autoOpen}
			onOpenChange={next => {
				if (open === undefined) setChoice(next)
				onOpenChange?.(next)
			}}
		/>
	)
}

const Root: Styled<'div'> = part('div', 'trace')
const Mark: Styled<'span'> = part('span', 'trace-mark', { 'aria-hidden': true })
const Title: Styled<'span'> = part('span', 'trace-title')
const Description: Styled<'span'> = part('span', 'trace-description')
const Trigger: Styled<typeof Collapsible.Trigger> = part(Collapsible.Trigger, 'collapsible-trigger')
const Content: typeof Collapsible.Content = Collapsible.Content

export { Content, Description, Disclosure, Line, Mark, Root, Title, Trigger, useTraceLine }
export type { DisclosureProps, LineProps, TraceLineContextValue, TraceStatus }
