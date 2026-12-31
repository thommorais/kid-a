import { markdownCode, Message as Nude, useMessage } from '@journ/ok-computer-solid/message'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { CodeBlock } from './code-block.jsx'
import { cn } from './lib/cn.js'
import { CopyLabel, smallAction } from './lib/copy.jsx'
import { dim } from './lib/theme.js'
import { Markdown } from './markdown.jsx'
import { TouchTarget } from './touch-target.jsx'

const codeParts = {
	Header: CodeBlock.Header,
	Language: CodeBlock.Language,
	Copy: CodeBlock.Copy,
	Code: CodeBlock.Code,
	Root: (props: ComponentProps<typeof CodeBlock.Root>): JSX.Element => (
		<CodeBlock.Root {...omit(props, 'class')} class={cn('my-3', props.class)} />
	),
}
const pre = markdownCode(codeParts)

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root
		{...omit(props, 'class')}
		class={cn('flex min-w-0 flex-col gap-2 data-[role=user]:items-end', props.class)}
	/>
)
const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const context = useMessage()
	return (
		<Nude.Content
			{...omit(props, 'class', 'components')}
			markdown={props.markdown ?? Markdown}
			components={{ pre, ...props.components }}
			class={cn(
				'min-w-0 text-sm/6',
				context.state.role === 'user' && ['max-w-[85%] rounded-bloom px-3 py-2 whitespace-pre-wrap', dim],
				props.class,
			)}
		/>
	)
}
const Actions = (props: ComponentProps<typeof Nude.Actions>): JSX.Element => (
	<Nude.Actions {...omit(props, 'class')} class={cn('flex items-center gap-1 empty:hidden', props.class)} />
)
const Copy = (props: ComponentProps<typeof Nude.Copy>): JSX.Element => (
	<Nude.Copy {...omit(props, 'class', 'children')} class={cn(smallAction, props.class)}>
		<TouchTarget>
			<Show when={props.children} fallback={<CopyLabel />}>
				{props.children}
			</Show>
		</TouchTarget>
	</Nude.Copy>
)
const Action = (props: ComponentProps<typeof Nude.Action>): JSX.Element => (
	<Nude.Action {...omit(props, 'class', 'children')} class={cn(smallAction, props.class)}>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Action>
)

const Message = { Root, Provider: Nude.Provider, Content, Actions, Copy, Action }

export { Message, useMessage }
export type { MessageContextValue, MessageProps, MessageRole } from '@journ/ok-computer-solid/message'
