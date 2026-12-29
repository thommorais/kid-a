'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/message-parts'
import { cn } from '../lib/cn'
import { dim } from '../lib/theme'
import { Markdown } from '../markdown'
import { TouchTarget } from '../touch-target'
import * as CodeBlock from './code-block-parts'
import { smallAction } from './lib/classes'

const CodeRoot: typeof CodeBlock.Root = ({ className, ...props }) => (
	<CodeBlock.Root {...props} className={cn('my-3', className)} />
)
const pre = Nude.markdownCode({ ...CodeBlock, Root: CodeRoot })

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex min-w-0 flex-col gap-2 data-[role=user]:items-end', className)} />
)

const Content: typeof Nude.Content = ({ className, components, markdown = Markdown, ...props }) => {
	const { role } = Nude.useMessage().state
	return (
		<Nude.Content
			{...props}
			markdown={markdown}
			components={{ pre, ...components }}
			className={cn(
				'min-w-0 text-sm/6',
				role === 'user' && ['max-w-[85%] rounded-bloom px-3 py-2 whitespace-pre-wrap', dim],
				className,
			)}
		/>
	)
}

const Actions: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Actions {...props} className={cn('flex items-center gap-1 empty:hidden', className)} />
)

const Copy: typeof Nude.Copy = ({ className, children, ...props }) => (
	<Nude.Copy {...props} className={cn(smallAction, className)}>
		<TouchTarget>{children ?? <CodeBlock.CopyLabel />}</TouchTarget>
	</Nude.Copy>
)

const Action: Styled<'button'> = ({ className, children, ...props }) => (
	<Nude.Action {...props} className={cn(smallAction, className)}>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Action>
)

export { Action, Actions, Content, Copy, Root }
