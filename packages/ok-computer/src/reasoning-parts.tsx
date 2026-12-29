'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import type { Styled } from '@journ/nude/styled'
import type { JSX } from 'react'
import * as Trace from './trace-parts'

type ReasoningContextValue = { state: { streaming: boolean; duration: number | undefined } }

const [ReasoningContext, useReasoningContext] = createRequiredContext<ReasoningContextValue>('Reasoning.Root')
const useReasoning: () => ReasoningContextValue = useReasoningContext

type RootProps = Omit<Trace.DisclosureProps, 'autoOpen'> & {
	streaming?: boolean
	/** Seconds the model spent thinking. */
	duration?: number
}

const Root = ({ streaming = false, duration, ...props }: RootProps): JSX.Element => (
	<ReasoningContext value={{ state: { streaming, duration } }}>
		<Trace.Disclosure data-slot='reasoning' {...props} autoOpen={streaming} />
	</ReasoningContext>
)

const Trigger: Styled<typeof Trace.Trigger> = props => {
	const { state } = useReasoning()
	return <Trace.Trigger data-streaming={state.streaming ? '' : undefined} {...props} />
}

const Content: Styled<typeof Trace.Content> = props => {
	const { state } = useReasoning()
	return <Trace.Content data-streaming={state.streaming ? '' : undefined} {...props} />
}

export { Content, Root, Trigger, useReasoning }
export type { ReasoningContextValue, RootProps }
