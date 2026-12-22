'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import type { TraceStatus } from '@journ/ok-computer-core/rules'
import type { JSX } from 'react'
import * as CodeBlock from './code-block-parts'
import { createStatusParts, type StatusParts } from './lib/status-disclosure'
import * as Trace from './trace-parts'

type TerminalContextValue = {
	state: { command: string; output: string | undefined; exitCode: number | undefined; status: TraceStatus }
}
type RootProps = Omit<Trace.DisclosureProps, 'autoOpen'> & {
	command: string
	output?: string
	/** Absent while the command runs. */
	exitCode?: number
}

const [TerminalContext, useTerminalContext] = createRequiredContext<TerminalContextValue>('Terminal.Root')
const useTerminal: () => TerminalContextValue = useTerminalContext

const Root = ({ command, output, exitCode, ...props }: RootProps): JSX.Element => {
	const status = exitCode === undefined ? 'running' : exitCode === 0 ? 'done' : 'error'
	return (
		<TerminalContext value={{ state: { command, output, exitCode, status } }}>
			<Trace.Disclosure data-slot='terminal' {...props} autoOpen={status === 'running'} />
		</TerminalContext>
	)
}

const parts: StatusParts = createStatusParts(useTerminal)
const Trigger: StatusParts['Trigger'] = parts.Trigger
const Content: StatusParts['Content'] = parts.Content

const Output = (props: Omit<CodeBlock.RootProps, 'code'>): JSX.Element | null => {
	const { output } = useTerminal().state
	return output ? <CodeBlock.Root data-terminal-output='' {...props} code={output} /> : null
}

export { Content, Output, Root, Trigger, useTerminal }
export type { RootProps, TerminalContextValue }
