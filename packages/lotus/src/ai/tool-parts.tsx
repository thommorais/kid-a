'use client'

import * as Nude from '@journ/ok-computer/tool-parts'
import { cn } from '../lib/cn'
import * as CodeBlock from './code-block-parts'
import * as Confirmation from './confirmation-parts'
import { codeFrame, confirmationFrame, stack } from './lib/classes'
import { lineTrigger } from './lib/line-parts'
import { styledContent, type ContentPart, type TriggerPart } from './lib/shell'
import { valueFrame } from './lib/value-frame'

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn(stack, 'gap-3', className)} />
)
const Trigger: TriggerPart = lineTrigger(Nude.Trigger, () => {
	const { state } = Nude.useTool()
	return { status: state.status, title: state.name, code: true }
})
const Content: ContentPart = styledContent(Nude.Content)

const Approval: typeof Nude.Approval = ({ className, children, ...props }) => {
	const { state } = Nude.useTool()
	return (
		<Nude.Approval {...props} className={cn(confirmationFrame, className)}>
			{children ?? (
				<>
					<Confirmation.Question>Allow {state.name}?</Confirmation.Question>
					<Nude.Input className={codeFrame}>
						<CodeBlock.Code lineNumbers={false} />
					</Nude.Input>
					<Confirmation.Actions>
						<Confirmation.Deny />
						<Confirmation.Approve />
					</Confirmation.Actions>
				</>
			)}
		</Nude.Approval>
	)
}

const Input: Nude.ValuePart = valueFrame(Nude.Input, 'Input')
const Output: Nude.ValuePart = valueFrame(Nude.Output, 'Output')
const ToolError: Nude.ValuePart = valueFrame(Nude.Error, 'Error')

export { Approval, Content, Input, Output, Root, ToolError as Error, Trigger }
