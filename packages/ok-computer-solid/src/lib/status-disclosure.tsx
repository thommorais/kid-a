import type { ComponentProps, JSX } from '@solidjs/web'
import { createContext, useContext, type ParentProps } from 'solid-js'
import { Trace, type TraceStatus } from '../trace.jsx'

export type StatusDisclosureContextValue = { state: { readonly status: TraceStatus | undefined } }
export type StatusDisclosureProps = ParentProps<{
	status?: TraceStatus
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
}>

/** A disclosure that opens while its status is running. Each call owns its context, so nested ones stay apart. */
export const createStatusDisclosure = () => {
	const Context = createContext<StatusDisclosureContextValue>({ state: { status: undefined } })
	const use = (): StatusDisclosureContextValue => useContext(Context)
	const Provider = (props: ParentProps<StatusDisclosureContextValue>): JSX.Element => (
		<Context value={props}>{props.children}</Context>
	)
	const Root = (props: StatusDisclosureProps): JSX.Element => (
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
	const Trigger = (props: ComponentProps<typeof Trace.Trigger>): JSX.Element => {
		const context = use()
		return <Trace.Trigger {...props} data-status={context.state.status} />
	}
	const Content = (props: ComponentProps<typeof Trace.Content>): JSX.Element => {
		const context = use()
		return <Trace.Content {...props} data-status={context.state.status} />
	}
	return { compound: { Root, Provider, Frame: Trace.Frame, Trigger, Content }, use }
}
