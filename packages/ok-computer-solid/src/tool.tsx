import type { ComponentProps, JSX } from '@solidjs/web'
import { createContext, omit, Show, useContext, type ParentProps } from 'solid-js'
import { CodeBlock } from './code-block.jsx'
import { Confirmation, type ApprovalResponse } from './confirmation.jsx'
import { Trace, type TraceStatus } from './trace.jsx'

type ToolState =
	| 'input-streaming'
	| 'input-available'
	| 'approval-requested'
	| 'approval-responded'
	| 'output-available'
	| 'output-error'
	| 'output-denied'
type ToolApproval = { id: string; approved?: boolean }
type ToolContextValue = {
	state: {
		readonly name: string
		readonly state: ToolState
		readonly status: TraceStatus
		readonly input: unknown
		readonly output: unknown
		readonly errorText: string | undefined
		readonly approval: ToolApproval | undefined
	}
	actions: { respond: ((response: ApprovalResponse) => void) | undefined }
}
type ToolProps = ParentProps<{
	name: string
	state: ToolState
	input?: unknown
	output?: unknown
	errorText?: string
	approval?: ToolApproval
	/** `false` once the stream ended, so a call still waiting for output counts as failed. */
	streaming?: boolean
	onRespond?: (response: ApprovalResponse) => void
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
}>

const toolStatus = (state: ToolState, approval: ToolApproval | undefined, streaming: boolean | undefined) => {
	switch (state) {
		case 'output-available':
			return 'done'
		case 'output-error':
			return 'error'
		case 'output-denied':
			return 'denied'
		case 'approval-requested':
			return 'pending'
		case 'approval-responded':
			return approval?.approved ? 'running' : 'denied'
		default:
			return streaming === false ? 'error' : 'running'
	}
}

const formatToolValue = (value: unknown): string => {
	if (typeof value === 'string') return value
	try {
		return JSON.stringify(value, null, 2) ?? String(value)
	} catch {
		return 'Unable to display value'
	}
}

const Context = createContext<ToolContextValue>()
const useTool = (): ToolContextValue => useContext(Context)
const Provider = (props: ParentProps<ToolContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

const Root = (props: ToolProps): JSX.Element => (
	<Provider
		state={{
			get name() {
				return props.name
			},
			get state() {
				return props.state
			},
			get status() {
				return toolStatus(props.state, props.approval, props.streaming)
			},
			get input() {
				return props.input
			},
			get output() {
				return props.output
			},
			get errorText() {
				return props.errorText
			},
			get approval() {
				return props.approval
			},
		}}
		actions={{
			get respond() {
				return props.onRespond
			},
		}}
	>
		<Trace.Disclosure open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
			{props.children}
		</Trace.Disclosure>
	</Provider>
)

const Trigger = (props: ComponentProps<typeof Trace.Trigger>): JSX.Element => {
	const context = useTool()
	return <Trace.Trigger {...props} data-status={context.state.status} data-tool-state={context.state.state} />
}
const Content = (props: ComponentProps<typeof Trace.Content>): JSX.Element => {
	const context = useTool()
	return <Trace.Content {...props} data-status={context.state.status} />
}
const Approval = (props: Omit<ComponentProps<typeof Confirmation.Root>, 'approvalId' | 'onRespond'>): JSX.Element => {
	const context = useTool()
	return (
		<Show when={context.state.state === 'approval-requested'}>
			<Confirmation.Root {...props} approvalId={context.state.approval?.id} onRespond={context.actions.respond} />
		</Show>
	)
}

type ValuePartProps = Omit<ComponentProps<typeof CodeBlock.Root>, 'code'>
const valuePart = (name: 'input' | 'output' | 'error', read: (context: ToolContextValue) => unknown) => {
	const Part = (props: ValuePartProps): JSX.Element => {
		const context = useTool()
		return (
			<Show when={name === 'error' ? !!read(context) : read(context) !== undefined}>
				<CodeBlock.Root {...omit(props)} code={formatToolValue(read(context))} data-tool-part={name} />
			</Show>
		)
	}
	return Part
}

const Tool = {
	Root,
	Provider,
	Frame: Trace.Frame,
	Trigger,
	Content,
	Approval,
	Input: valuePart('input', context => context.state.input),
	Output: valuePart('output', context => context.state.output),
	Error: valuePart('error', context => context.state.errorText),
}

export { formatToolValue, Tool, toolStatus, useTool }
export type { ToolApproval, ToolContextValue, ToolProps, ToolState }
