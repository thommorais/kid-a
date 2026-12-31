import { Button, type ButtonProps } from '@journ/nude-solid/button'
import { Markdown, type MarkdownComponents, type MarkdownProps } from '@journ/nude-solid/markdown'
import { part } from '@journ/nude-solid/part'
import type { JSX } from '@solidjs/web'
import { omit, Show, type Component } from 'solid-js'
import { CodeBlock, CopyButton, type CopyButtonProps } from './code-block.jsx'
import { markdownCode } from './lib/markdown-code.jsx'
import { Provider, useMessage, type MessageRole } from './lib/message-context.js'

type MessageProps = Omit<JSX.HTMLAttributes<HTMLElement>, 'role'> & { role: MessageRole; text?: string }

const defaultPre = markdownCode(CodeBlock, () => 'Copy')

const Root = (props: MessageProps): JSX.Element => (
	<Provider
		state={{
			get role() {
				return props.role
			},
			get text() {
				return props.text
			},
		}}
	>
		<article
			{...omit(props, 'role', 'text')}
			data-slot='message'
			data-role={props.role}
			aria-label={props['aria-label'] ?? props.role}
		/>
	</Provider>
)

type ContentProps = JSX.HTMLAttributes<HTMLDivElement> & {
	/** Merged over the default components, which draw fenced code as a code block. */
	components?: MarkdownComponents
	/** The markdown renderer for assistant text. Defaults to nude-solid's Markdown. */
	markdown?: Component<MarkdownProps>
}

/** Assistant text renders as markdown without raw HTML. User and system text stays plain. */
const Content = (props: ContentProps): JSX.Element => {
	const context = useMessage()
	const Renderer = props.markdown ?? Markdown
	return (
		<div {...omit(props, 'components', 'markdown', 'children')} data-slot='message-content'>
			<Show when={context.state.role === 'assistant'} fallback={props.children ?? context.state.text}>
				<Renderer components={{ pre: defaultPre, ...props.components }} skipHtml>
					{context.state.text}
				</Renderer>
			</Show>
		</div>
	)
}

const Copy = (props: Omit<CopyButtonProps, 'text'>): JSX.Element => {
	const context = useMessage()
	return (
		<Show when={context.state.text}>{text => <CopyButton {...props} text={text()} data-slot='message-copy' />}</Show>
	)
}

const Action = (props: ButtonProps): JSX.Element => <Button {...props} data-slot='message-action' />

const Message = { Root, Provider, Content, Actions: part('div', 'message-actions'), Copy, Action }

export { markdownCode, Message, useMessage }
export type { MessageProps, MessageRole }
export type { CodeParts } from './lib/markdown-code.jsx'
export type { MessageContextValue } from './lib/message-context.js'
