import type { ComponentProps } from 'react'
import ReactMarkdown from 'react-markdown'

type MarkdownProps = ComponentProps<typeof ReactMarkdown> & {
	/** Applied to the wrapper. */
	className?: string
}

const Markdown = ({ className, ...props }: MarkdownProps) => (
	<div data-slot='markdown' className={className}>
		<ReactMarkdown {...props} />
	</div>
)

export { Markdown }
export type { MarkdownProps }
export type { Components as MarkdownComponents } from 'react-markdown'
