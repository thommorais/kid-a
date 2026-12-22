import {
	Markdown as NudeMarkdown,
	type MarkdownComponents,
	type MarkdownProps as NudeMarkdownProps,
} from '@journ/nude-solid/markdown'
import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { displayTitle } from './lib/text-styles.js'

const components: MarkdownComponents = {
	h1: props => <h1 {...omit(props, 'node')} class={cn(displayTitle, 'mt-6 mb-2 text-3xl/9', props.class)} />,
	h2: props => <h2 {...omit(props, 'node')} class={cn(displayTitle, 'mt-5 mb-2', props.class)} />,
	h3: props => <h3 {...omit(props, 'node')} class={cn('mt-4 mb-1 text-base/6 font-medium', props.class)} />,
	p: props => <p {...omit(props, 'node')} class={cn('my-3 text-sm/6 text-pretty', props.class)} />,
	a: props => (
		<a
			{...omit(props, 'node')}
			class={cn(
				'rounded-sm underline decoration-current/40 underline-offset-4 outline-none hover:decoration-current focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-bloom-focus',
				props.class,
			)}
		/>
	),
	ul: props => (
		<ul {...omit(props, 'node')} class={cn('my-3 list-disc pl-5 text-sm/6 marker:opacity-50', props.class)} />
	),
	ol: props => (
		<ol {...omit(props, 'node')} class={cn('my-3 list-decimal pl-5 text-sm/6 marker:opacity-50', props.class)} />
	),
	li: props => <li {...omit(props, 'node')} class={cn('my-1', props.class)} />,
	blockquote: props => (
		<blockquote
			{...omit(props, 'node')}
			class={cn('my-3 border-l-2 border-current/30 pl-4 text-sm/6 opacity-80', props.class)}
		/>
	),
	hr: props => <hr {...omit(props, 'node')} class={cn('my-6 border-0 border-t border-current/15', props.class)} />,
	code: props => (
		<code {...omit(props, 'node')} class={cn('bg-current/10 px-1 py-0.5 font-mono text-xs', props.class)} />
	),
	pre: props => (
		<pre
			{...omit(props, 'node')}
			class={cn(
				'scrollbar-bloom my-3 overflow-x-auto border border-current/10 bg-current/5 p-4 font-mono text-xs/5 [&_code]:bg-transparent [&_code]:p-0',
				props.class,
			)}
		/>
	),
	strong: props => <strong {...omit(props, 'node')} class={cn('font-semibold', props.class)} />,
}

type MarkdownProps = NudeMarkdownProps

const Markdown = (props: MarkdownProps): JSX.Element => (
	<NudeMarkdown
		{...omit(props, 'components', 'class')}
		components={{ ...components, ...props.components }}
		class={cn('[&>:first-child]:mt-0 [&>:last-child]:mb-0', props.class)}
	/>
)

export { Markdown }
export { defaultUrlTransform } from '@journ/nude-solid/markdown'
export type { MarkdownProps }
export type { MarkdownComponentProps, MarkdownComponents } from '@journ/nude-solid/markdown'
