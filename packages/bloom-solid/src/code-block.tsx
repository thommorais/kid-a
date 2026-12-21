import {
	CodeBlock as Nude,
	CopyButton as NudeCopyButton,
	useCodeBlock,
	useCopyButton,
	type CopyStatus,
} from '@journ/ok-computer-solid/code-block'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { codeFrame } from './lib/ai-classes.js'
import { line } from './lib/theme.js'
import { TouchTarget } from './touch-target.jsx'

const copyLabels: Record<CopyStatus, string> = { idle: 'Copy', copied: 'Copied', failed: 'Copy failed' }
const CopyLabel = (): JSX.Element => {
	const context = useCopyButton()
	return <>{copyLabels[context.state.status]}</>
}
const copyClass = cn(interactive, 'rounded-bloom px-2 py-0.5 font-mono text-xs/5')
const CopyButton = (props: ComponentProps<typeof NudeCopyButton>): JSX.Element => (
	<NudeCopyButton {...omit(props, 'class', 'children')} class={cn(copyClass, props.class)}>
		<TouchTarget>
			<Show when={props.children} fallback={<CopyLabel />}>
				{props.children}
			</Show>
		</TouchTarget>
	</NudeCopyButton>
)

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...omit(props, 'class')} class={cn(codeFrame, props.class)} />
)
const Header = (props: ComponentProps<typeof Nude.Header>): JSX.Element => (
	<Nude.Header
		{...omit(props, 'class')}
		class={cn('flex items-center justify-between gap-2 border-b py-1 pr-1 pl-3', line, props.class)}
	/>
)
const Language = (props: ComponentProps<typeof Nude.Language>): JSX.Element => (
	<Nude.Language {...omit(props, 'class')} class={cn('font-mono text-xs/5 opacity-60', props.class)} />
)
const Copy = (props: ComponentProps<typeof Nude.Copy>): JSX.Element => (
	<Nude.Copy {...omit(props, 'class', 'children')} class={cn(copyClass, props.class)}>
		<TouchTarget>
			<Show when={props.children} fallback={<CopyLabel />}>
				{props.children}
			</Show>
		</TouchTarget>
	</Nude.Copy>
)
const numbers =
	'[&_[data-slot=code-block-line-number]]:mr-4 [&_[data-slot=code-block-line-number]]:inline-block [&_[data-slot=code-block-line-number]]:w-6 [&_[data-slot=code-block-line-number]]:text-right [&_[data-slot=code-block-line-number]]:opacity-40 [&_[data-slot=code-block-line-number]]:select-none'
const Code = (props: ComponentProps<typeof Nude.Code>): JSX.Element => (
	<Nude.Code
		{...omit(props, 'class')}
		class={cn('scrollbar-bloom overflow-x-auto px-3 py-2 font-mono text-xs/5', numbers, props.class)}
	/>
)

const CodeBlock = { Root, Provider: Nude.Provider, Header, Language, Copy, Code }

export { CodeBlock, CopyButton, useCodeBlock, useCopyButton }
export type {
	CodeBlockContextValue,
	CodeBlockProps,
	CopyButtonContextValue,
	CopyButtonProps,
	CopyStatus,
} from '@journ/ok-computer-solid/code-block'
