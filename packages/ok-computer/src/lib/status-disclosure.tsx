'use client'

import type { Styled } from '@journ/nude/styled'
import type { TraceStatus } from '@journ/ok-computer-core/rules'
import { createContext, use, type JSX } from 'react'
import * as Trace from '../trace-parts'

type StatusContextValue = { state: { status: TraceStatus | undefined } }
type StatusDisclosureProps = Omit<Trace.DisclosureProps, 'autoOpen'> & { status?: TraceStatus }

type StatusParts = {
	Trigger: Styled<typeof Trace.Trigger>
	Content: Styled<typeof Trace.Content>
}
type StatusDisclosure = StatusParts & {
	Root: (props: StatusDisclosureProps) => JSX.Element
	useStatus: () => StatusContextValue
}

/** Trigger and Content parts that mark themselves with the status a compound derives. */
const createStatusParts = (useStatus: () => StatusContextValue): StatusParts => ({
	Trigger: props => {
		const { state } = useStatus()
		return <Trace.Trigger data-status={state.status} {...props} />
	},
	Content: props => {
		const { state } = useStatus()
		return <Trace.Content data-status={state.status} {...props} />
	},
})

/** A disclosure that opens while its status is running. Each call owns its context, so nested ones stay apart. */
const createStatusDisclosure = (slot: string): StatusDisclosure => {
	const Context = createContext<StatusContextValue>({ state: { status: undefined } })
	const useStatus = () => use(Context)
	const Root = ({ status, ...props }: StatusDisclosureProps) => (
		<Context value={{ state: { status } }}>
			<Trace.Disclosure data-slot={slot} {...props} autoOpen={status === 'running'} />
		</Context>
	)
	return { Root, ...createStatusParts(useStatus), useStatus }
}

export { createStatusDisclosure, createStatusParts }
export type { StatusContextValue, StatusDisclosure, StatusDisclosureProps, StatusParts }
