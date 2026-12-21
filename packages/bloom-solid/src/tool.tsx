import { Tool as Nude, useTool } from '@journ/ok-computer-solid/tool'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { CodeBlock } from './code-block.jsx'
import { Confirmation } from './confirmation.jsx'
import { codeFrame, confirmationFrame } from './lib/ai-classes.js'
import { cn } from './lib/cn.js'
import { styledContent, styledTrigger } from './lib/trace-parts.jsx'
import { Trace } from './trace.jsx'

const Shell = styledTrigger(Nude.Trigger)
const Trigger = (props: ComponentProps<typeof Nude.Trigger>): JSX.Element => {
	const context = useTool()
	return (
		<Shell {...omit(props, 'children')}>
			<Trace.Line status={context.state.status}>
				<Trace.Mark />
				<Trace.Title>
					<Show when={props.children} fallback={context.state.name}>
						{props.children}
					</Show>
				</Trace.Title>
			</Trace.Line>
		</Shell>
	)
}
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

const valuePart = (Part: typeof Nude.Input, label: string) => {
	const Styled = (props: ComponentProps<typeof Nude.Input>): JSX.Element => (
		<Part {...omit(props, 'class', 'children')} class={cn(codeFrame, props.class)}>
			<Show
				when={props.children}
				fallback={
					<>
						<CodeBlock.Header>
							<CodeBlock.Language>{label}</CodeBlock.Language>
							<CodeBlock.Copy />
						</CodeBlock.Header>
						<CodeBlock.Code lineNumbers={false} />
					</>
				}
			>
				{props.children}
			</Show>
		</Part>
	)
	return Styled
}

const Tool = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame: Nude.Frame,
	Trigger,
	Content: styledContent(Nude.Content),
	Approval,
	Input: valuePart(Nude.Input, 'Input'),
	Output: valuePart(Nude.Output, 'Output'),
	Error: valuePart(Nude.Error, 'Error'),
}

export { Tool, useTool }
export type { ToolApproval, ToolContextValue, ToolProps, ToolState } from '@journ/ok-computer-solid/tool'
