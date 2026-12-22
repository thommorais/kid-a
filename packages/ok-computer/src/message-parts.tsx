'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Button } from '@journ/nude/button'
import { part } from '@journ/nude/lib/part'
import { Markdown, type MarkdownComponents } from '@journ/nude/markdown'
import type { Styled } from '@journ/nude/styled'
import type { ComponentPropsWithRef, ComponentType, JSX, ReactNode } from 'react'
import * as CodeBlock from './code-block-parts'

type MessageRole = 'user' | 'assistant' | 'system'
type MessageContextValue = { state: { role: MessageRole; text: string | undefined } }
type RootProps = Omit<ComponentPropsWithRef<'article'>, 'role'> & { role: MessageRole; text?: string }
type CodeParts = Pick<typeof CodeBlock, 'Root' | 'Header' | 'Language' | 'Copy' | 'Code'>
type Pre = Extract<NonNullable<MarkdownComponents['pre']>, (...args: never[]) => unknown>

const [MessageContext, useMessageContext] = createRequiredContext<MessageContextValue>('Message.Root')
const useMessage: () => MessageContextValue = useMessageContext

/** A markdown `pre` override that draws fenced code with the given code block parts. Create it once, outside render. */
const markdownCode = (parts: CodeParts = CodeBlock, copyLabel?: ReactNode): Pre => {
	const CodePre: Pre = ({ node, children }) => {
		const element = node?.children[0]
		if (element?.type !== 'element' || element.tagName !== 'code') return <pre>{children}</pre>
		const code = element.children
			.map(child => (child.type === 'text' ? child.value : ''))
			.join('')
			.replace(/\n$/, '')
		const language = String(element.properties.className ?? '').match(/language-([\w+#.-]+)/)?.[1]
		return (
			<parts.Root code={code} language={language}>
				<parts.Header>
					<parts.Language />
					<parts.Copy>{copyLabel}</parts.Copy>
				</parts.Header>
				<parts.Code />
			</parts.Root>
		)
	}
	return CodePre
}

const defaultPre = markdownCode(CodeBlock, 'Copy')

const Root = ({ role, text, ...props }: RootProps): JSX.Element => (
	<MessageContext value={{ state: { role, text } }}>
		<article data-slot='message' data-role={role} aria-label={role} {...props} />
	</MessageContext>
)

/** What `Message.Content` passes to its markdown renderer. */
type RendererProps = { components: MarkdownComponents; skipHtml: boolean; children: string | undefined }
type ContentProps = ComponentPropsWithRef<'div'> & {
	/** Merged over the default components, which draw fenced code as a code block. */
	components?: MarkdownComponents
	/** The markdown renderer for assistant text. Defaults to nude's Markdown. */
	markdown?: ComponentType<RendererProps>
}

/** Assistant text renders as markdown without raw HTML. User and system text stays plain. */
const Content = ({ components, markdown: Renderer = Markdown, children, ...props }: ContentProps): JSX.Element => {
	const { role, text } = useMessage().state
	return (
		<div data-slot='message-content' {...props}>
			{role === 'assistant' ? (
				<Renderer components={{ pre: defaultPre, ...components }} skipHtml>
					{text}
				</Renderer>
			) : (
				(children ?? text)
			)}
		</div>
	)
}

const Actions: Styled<'div'> = part('div', 'message-actions')

const Copy = (props: Omit<CodeBlock.CopyButtonProps, 'text'>): JSX.Element | null => {
	const { text } = useMessage().state
	return text ? <CodeBlock.CopyButton data-slot='message-copy' {...props} text={text} /> : null
}

const Action: Styled<'button'> = props => <Button data-slot='message-action' {...props} />

export { Action, Actions, Content, Copy, markdownCode, Root, useMessage }
export type { CodeParts, ContentProps, MessageContextValue, MessageRole, RendererProps, RootProps }
