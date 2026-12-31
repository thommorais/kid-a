import type { MarkdownComponents } from '@journ/nude-solid/markdown'
import type { JSX } from '@solidjs/web'
import { CodeBlock } from '../code-block.jsx'

type CodeParts = Pick<typeof CodeBlock, 'Root' | 'Header' | 'Language' | 'Copy' | 'Code'>

/** A markdown `pre` override that draws fenced code with the given code block parts. */
const markdownCode = (parts: CodeParts = CodeBlock, copyLabel?: () => JSX.Element): MarkdownComponents['pre'] => {
	const Pre: NonNullable<MarkdownComponents['pre']> = props => {
		const element = props.node.children[0]
		if (element?.type !== 'element' || element.tagName !== 'code') return <pre>{props.children}</pre>
		const code = element.children
			.map(child => (child.type === 'text' ? child.value : ''))
			.join('')
			.replace(/\n$/, '')
		const language = String(element.properties.className ?? '').match(/language-([\w+#.-]+)/)?.[1]
		return (
			<parts.Root code={code} language={language}>
				<parts.Header>
					<parts.Language />
					<parts.Copy>{copyLabel?.()}</parts.Copy>
				</parts.Header>
				<parts.Code />
			</parts.Root>
		)
	}
	return Pre
}

export { markdownCode }
export type { CodeParts }
