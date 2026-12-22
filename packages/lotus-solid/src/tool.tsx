import { Tool as Nude, useTool } from '@journ/ok-computer-solid/tool'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { CodeBlock } from './code-block.jsx'
import { Confirmation } from './confirmation.jsx'
import { codeFrame, confirmationFrame } from './lib/ai-classes.js'
import { cn } from './lib/cn.js'
import { lineTrigger } from './lib/line-parts.jsx'
import { styledContent } from './lib/trace-parts.jsx'
import { valueFrame } from './lib/value-frame.jsx'

const Trigger = lineTrigger(Nude.Trigger, () => {
	const context = useTool()
	return { status: () => context.state.status, title: () => context.state.name, code: true }
})
const Approval = (props: ComponentProps<typeof Nude.Approval>): JSX.Element => {
	const context = useTool()
	return (
		<Nude.Approval {...omit(props, 'class', 'children')} class={cn(confirmationFrame, props.class)}>
			<Show
				when={props.children}
				fallback={
					<>
						<Confirmation.Question>Allow {context.state.name}?</Confirmation.Question>
						<Nude.Input class={codeFrame}>
							<CodeBlock.Code lineNumbers={false} />
						</Nude.Input>
						<Confirmation.Actions>
							<Confirmation.Deny />
							<Confirmation.Approve />
						</Confirmation.Actions>
					</>
				}
			>
				{props.children}
			</Show>
		</Nude.Approval>
	)
}

const Tool = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame: Nude.Frame,
	Trigger,
	Content: styledContent(Nude.Content),
	Approval,
	Input: valueFrame(Nude.Input, 'Input'),
	Output: valueFrame(Nude.Output, 'Output'),
	Error: valueFrame(Nude.Error, 'Error'),
}

export { Tool, useTool }
export type { ToolApproval, ToolContextValue, ToolProps, ToolState } from '@journ/ok-computer-solid/tool'
