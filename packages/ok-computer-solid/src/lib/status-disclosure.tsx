import type { ComponentProps, JSX } from '@solidjs/web'
import type { ParentProps } from 'solid-js'
import { Trace, type TraceStatus } from '../trace.jsx'
import { createPartContext } from './part-context.jsx'

export type StatusDisclosureContextValue = { state: { readonly status: TraceStatus | undefined } }
export type StatusDisclosureProps = ParentProps<{
	status?: TraceStatus
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
}>

/** Trigger and Content parts that mark themselves with the status a compound derives. */
type UseStatus = () => { state: { readonly status: TraceStatus | undefined } }

export const statusTrigger =
	(use: UseStatus) =>
	(props: ComponentProps<typeof Trace.Trigger>): JSX.Element => {
		const context = use()
		return <Trace.Trigger {...props} data-status={context.state.status} />
	}

export const statusContent =
	(use: UseStatus) =>
	(props: ComponentProps<typeof Trace.Content>): JSX.Element => {
		const context = use()
		return <Trace.Content {...props} data-status={context.state.status} />
	}

/** A disclosure that opens while its status is running. Each call owns its context, so nested ones stay apart. */
export const createStatusContext = () =>
	createPartContext<StatusDisclosureContextValue>({ state: { status: undefined } })

export const statusRoot =
	(Provider: ReturnType<typeof createStatusContext>['Provider']) =>
	(props: StatusDisclosureProps): JSX.Element => (
		<Provider
			state={{
				get status() {
					return props.status
				},
			}}
		>
			<Trace.Disclosure
				open={props.open}
				defaultOpen={props.defaultOpen}
				onOpenChange={props.onOpenChange}
				autoOpen={props.status === 'running'}
			>
				{props.children}
			</Trace.Disclosure>
		</Provider>
	)
