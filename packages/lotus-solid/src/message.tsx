import { markdownCode, Message as Nude, useMessage } from '@journ/ok-computer-solid/message'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { CodeBlock } from './code-block.jsx'
import { cn } from './lib/cn.js'
import { CopyLabel, smallAction } from './lib/copy.jsx'
import { dim } from './lib/theme.js'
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
const prose = [
	'[&_[data-slot=markdown]>:first-child]:mt-0 [&_[data-slot=markdown]>:last-child]:mb-0',
	'[&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1',
	'[&_a]:underline [&_a]:decoration-current/40 [&_a]:underline-offset-4 [&_strong]:font-semibold',
	'[&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:bg-current/10 [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-xs',
	'[&_h1]:font-journ-display [&_h1]:text-2xl/none [&_h1]:uppercase [&_h2]:font-journ-display [&_h2]:text-xl/none [&_h2]:uppercase',
]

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
			components={{ pre, ...props.components }}
			class={cn(
				'min-w-0 text-sm/6',
				prose,
				context.state.role === 'user' && ['max-w-[85%] rounded-3xl px-4 py-2 whitespace-pre-wrap', dim],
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
