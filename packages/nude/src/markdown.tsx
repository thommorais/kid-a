import type { ComponentProps, JSX } from 'react'
import ReactMarkdown from 'react-markdown'

type MarkdownProps = ComponentProps<typeof ReactMarkdown> & {
	/** Applied to the wrapper. */
	className?: string
}

const Markdown = ({ className, ...props }: MarkdownProps): JSX.Element => (
	<div data-slot='markdown' className={className}>
		<ReactMarkdown {...props} />
	</div>
)

export { Markdown }
export type { MarkdownProps }
export type { Components as MarkdownComponents } from 'react-markdown'
