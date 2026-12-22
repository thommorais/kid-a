'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import * as Popover from '@journ/nude/popover-parts'
import type { Styled } from '@journ/nude/styled'
import { safeUrl, sourceName } from '@journ/ok-computer-core/rules'
import type { ComponentProps, ComponentPropsWithRef, JSX } from 'react'

type InlineCitationContextValue = {
	state: {
		url: string
		href: string | undefined
		name: string
		title: string | undefined
		description: string | undefined
	}
}
type RootProps = ComponentProps<typeof Popover.Root> & { url: string; title?: string; description?: string }

const [CitationContext, useCitationContext] = createRequiredContext<InlineCitationContextValue>('InlineCitation.Root')
const useInlineCitation: () => InlineCitationContextValue = useCitationContext

const Root = ({ url, title, description, ...props }: RootProps): JSX.Element => (
	<CitationContext value={{ state: { url, href: safeUrl(url), name: sourceName(url), title, description } }}>
		<Popover.Root {...props} />
	</CitationContext>
)

const Trigger = ({ children, ...props }: ComponentPropsWithRef<typeof Popover.Trigger>): JSX.Element => {
	const { state } = useInlineCitation()
	return (
		<Popover.Trigger data-slot='inline-citation-trigger' {...props}>
			{children ?? state.name}
		</Popover.Trigger>
	)
}
const Content: typeof Popover.Content = Popover.Content

const Link = ({ children, ...props }: Omit<ComponentPropsWithRef<'a'>, 'href'>): JSX.Element => {
	const { state } = useInlineCitation()
	return (
		<a data-slot='inline-citation-link' target='_blank' rel='noopener noreferrer' {...props} href={state.href}>
			{children ?? state.title ?? state.url}
		</a>
	)
}

const Description: Styled<'span'> = ({ children, ...props }) => {
	const { state } = useInlineCitation()
	return (
		<span data-slot='inline-citation-description' {...props}>
			{children ?? state.description}
		</span>
	)
}

export { Content, Description, Link, Root, Trigger, useInlineCitation }
export type { InlineCitationContextValue, RootProps }
