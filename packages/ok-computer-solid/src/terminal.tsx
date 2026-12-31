import type { ComponentProps, JSX } from '@solidjs/web'
import { Show, type ParentProps } from 'solid-js'
import { CodeBlock } from './code-block.jsx'
import { createPartContext } from './lib/part-context.jsx'
import { statusTrigger, statusContent } from './lib/status-disclosure.jsx'
import { Trace, type TraceStatus } from './trace.jsx'

type TerminalContextValue = {
	state: {
		readonly command: string
		readonly output: string | undefined
		readonly exitCode: number | undefined
		readonly status: TraceStatus
	}
}
type TerminalProps = ParentProps<{
	command: string
	output?: string
	/** Absent while the command runs. */
	exitCode?: number
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
}>

const { Provider, use: useTerminal } = createPartContext<TerminalContextValue>()

const Root = (props: TerminalProps): JSX.Element => {
	const status = (): TraceStatus => (props.exitCode === undefined ? 'running' : props.exitCode === 0 ? 'done' : 'error')
	return (
		<Provider
			state={{
				get command() {
					return props.command
				},
				get output() {
					return props.output
				},
				get exitCode() {
					return props.exitCode
				},
				get status() {
					return status()
				},
			}}
		>
			<Trace.Disclosure
				open={props.open}
				defaultOpen={props.defaultOpen}
				onOpenChange={props.onOpenChange}
				autoOpen={status() === 'running'}
			>
				{props.children}
			</Trace.Disclosure>
		</Provider>
	)
}

const Output = (props: Omit<ComponentProps<typeof CodeBlock.Root>, 'code'>): JSX.Element => {
	const context = useTerminal()
	return (
		<Show when={context.state.output}>
			{output => <CodeBlock.Root {...props} code={output()} data-terminal-output='' />}
		</Show>
	)
}

const Trigger = statusTrigger(useTerminal)
const Content = statusContent(useTerminal)
const Terminal = { Root, Provider, Frame: Trace.Frame, Trigger, Content, Output }

export { Terminal, useTerminal }
export type { TerminalContextValue, TerminalProps }
