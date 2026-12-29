'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import type { Styled } from '@journ/nude/styled'
import {
	formatToolValue,
	toolStatus,
	type ToolApproval,
	type ToolState,
	type TraceStatus,
} from '@journ/ok-computer-core/rules'
import type { JSX } from 'react'
import * as CodeBlock from './code-block-parts'
import * as Confirmation from './confirmation-parts'
import { createStatusParts, type StatusParts } from './lib/status-disclosure'
import * as Trace from './trace-parts'

type ToolContextValue = {
	state: {
		name: string
		state: ToolState
		status: TraceStatus
		input: unknown
		output: unknown
		errorText: string | undefined
		approval: ToolApproval | undefined
	}
	actions: { respond: ((response: Confirmation.ApprovalResponse) => void) | undefined }
}
type RootProps = Omit<Trace.DisclosureProps, 'autoOpen'> & {
	name: string
	state: ToolState
	input?: unknown
	output?: unknown
	errorText?: string
	approval?: ToolApproval
	/** `false` once the stream ended, so a call still waiting for output counts as failed. */
	streaming?: boolean
	onRespond?: (response: Confirmation.ApprovalResponse) => void
}

const [ToolContext, useToolContext] = createRequiredContext<ToolContextValue>('Tool.Root')
const useTool: () => ToolContextValue = useToolContext

const Root = ({
	name,
	state,
	input,
	output,
	errorText,
	approval,
	streaming,
	onRespond,
	...props
}: RootProps): JSX.Element => (
	<ToolContext
		value={{
			state: { name, state, status: toolStatus(state, approval, streaming), input, output, errorText, approval },
			actions: { respond: onRespond },
		}}
	>
		<Trace.Disclosure data-slot='tool' {...props} />
	</ToolContext>
)

const parts: StatusParts = createStatusParts(useTool)

const Trigger: Styled<typeof Trace.Trigger> = props => {
	const { state } = useTool()
	return <parts.Trigger data-tool-state={state.state} {...props} />
}
const Content: StatusParts['Content'] = parts.Content

type ApprovalProps = Omit<Confirmation.RootProps, 'approvalId' | 'onRespond'>

const Approval = (props: ApprovalProps): JSX.Element | null => {
	const { state, actions } = useTool()
	if (state.state !== 'approval-requested') return null
	return <Confirmation.Root {...props} approvalId={state.approval?.id} onRespond={actions.respond} />
}

type ValueProps = Omit<CodeBlock.RootProps, 'code'>
type ValuePart = (props: ValueProps) => JSX.Element | null

const valuePart = (name: string, read: (state: ToolContextValue['state']) => unknown): ValuePart => {
	const Value: ValuePart = props => {
		const value = read(useTool().state)
		if (value === undefined) return null
		return <CodeBlock.Root data-tool-part={name} {...props} code={formatToolValue(value)} />
	}
	return Value
}

const Input: ValuePart = valuePart('input', state => state.input)
const Output: ValuePart = valuePart('output', state => state.output)
const ToolError: ValuePart = valuePart('error', state => state.errorText || undefined)

export { Approval, Content, Input, Output, Root, ToolError as Error, Trigger, useTool }
export type { ApprovalProps, RootProps, ToolContextValue, ValuePart, ValueProps }
export type { ToolApproval, ToolState } from '@journ/ok-computer-core/rules'
