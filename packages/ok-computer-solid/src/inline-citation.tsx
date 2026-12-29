import { Popover, type PopoverProps } from '@journ/nude-solid/popover'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { safeUrl, sourceName } from '@journ/ok-computer-core/rules'
import { createPartContext } from './lib/part-context.jsx'

type InlineCitationContextValue = {
	state: {
		readonly url: string
		readonly href: string | undefined
		readonly name: string
		readonly title: string | undefined
		readonly description: string | undefined
	}
}
type InlineCitationProps = PopoverProps & { url: string; title?: string; description?: string }

const { Provider, use: useInlineCitation } = createPartContext<InlineCitationContextValue>()

const Root = (props: InlineCitationProps): JSX.Element => (
	<Provider
		state={{
			get url() {
				return props.url
			},
			get href() {
				return safeUrl(props.url)
			},
			get name() {
				return sourceName(props.url)
			},
			get title() {
				return props.title
			},
			get description() {
				return props.description
			},
		}}
	>
		<Popover.Root open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
			{props.children}
		</Popover.Root>
	</Provider>
)

const Trigger = (props: ComponentProps<typeof Popover.Trigger>): JSX.Element => {
	const context = useInlineCitation()
	return (
		<Popover.Trigger {...omit(props, 'children')} data-slot='inline-citation-trigger'>
			{props.children ?? context.state.name}
		</Popover.Trigger>
	)
}

const Link = (props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>): JSX.Element => {
	const context = useInlineCitation()
	return (
		<a
			{...omit(props, 'children')}
			href={context.state.href}
			target='_blank'
			rel='noopener noreferrer'
			data-slot='inline-citation-link'
		>
			{props.children ?? context.state.title ?? context.state.url}
		</a>
	)
}

const Description = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
	const context = useInlineCitation()
	return (
		<span {...omit(props, 'children')} data-slot='inline-citation-description'>
			{props.children ?? context.state.description}
		</span>
	)
}

const InlineCitation = { Root, Provider, Trigger, Content: Popover.Content, Link, Description }

export { InlineCitation, useInlineCitation }
export type { InlineCitationContextValue, InlineCitationProps }
