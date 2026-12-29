'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import type { Styled } from '@journ/nude/styled'
import {
	isExternalFrame,
	parseStack,
	safeUrl,
	type Stack,
	type StackFrame,
	type TraceStatus,
} from '@journ/ok-computer-core/rules'
import type { ComponentPropsWithRef, JSX } from 'react'
import { createStatusParts, type StatusParts } from './lib/status-disclosure'
import * as Trace from './trace-parts'

type StackTraceContextValue = { state: Stack & { status: TraceStatus } }
type RootProps = Omit<Trace.DisclosureProps, 'autoOpen'> & {
	error: string
	/** Parsed frames. Without them, every line after the first counts as a frame. */
	frames?: readonly StackFrame[]
}

const [StackTraceContext, useStackTraceContext] = createRequiredContext<StackTraceContextValue>('StackTrace.Root')
const useStackTrace: () => StackTraceContextValue = useStackTraceContext

const Root = ({ error, frames, ...props }: RootProps): JSX.Element => (
	<StackTraceContext value={{ state: { ...parseStack(error, frames), status: 'error' } }}>
		<Trace.Disclosure data-slot='stack-trace' {...props} />
	</StackTraceContext>
)

const parts: StatusParts = createStatusParts(useStackTrace)
const Trigger: StatusParts['Trigger'] = parts.Trigger
const Content: StatusParts['Content'] = parts.Content

const Details: Styled<'div'> = ({ children, ...props }) => {
	const { state } = useStackTrace()
	return (
		<div data-slot='stack-trace-details' {...props}>
			{children ?? state.details}
		</div>
	)
}

type FrameProps = ComponentPropsWithRef<'div'> & { frame: StackFrame }

const Frame = ({ frame, children, ...props }: FrameProps): JSX.Element => {
	const href = frame.url && safeUrl(frame.url)
	const text = children ?? frame.text
	return (
		<div data-slot='stack-trace-frame' data-external={isExternalFrame(frame) ? '' : undefined} {...props}>
			{href ? <a href={href}>{text}</a> : text}
		</div>
	)
}

export { Content, Details, Frame, Root, Trigger, useStackTrace }
export type { FrameProps, RootProps, StackTraceContextValue }
export type { StackFrame } from '@journ/ok-computer-core/rules'
