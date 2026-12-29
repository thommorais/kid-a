import type { JSX } from '@solidjs/web'
import { omit, type ParentProps } from 'solid-js'
import { safeUrl, sourceName, uniqueSources, type Source } from '@journ/ok-computer-core/rules'
import { createPartContext } from './lib/part-context.jsx'
import { Trace } from './trace.jsx'

type SourcesContextValue = { state: { readonly sources: readonly Source[] } }
type SourcesProps = ParentProps<{
	sources: readonly Source[]
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
}>

const { Provider, use: useSources } = createPartContext<SourcesContextValue>()

const Root = (props: SourcesProps): JSX.Element => {
	const sources = () => uniqueSources(props.sources)
	return (
		<Provider
			state={{
				get sources() {
					return sources()
				},
			}}
		>
			<Trace.Disclosure open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
				{props.children}
			</Trace.Disclosure>
		</Provider>
	)
}

const Link = (props: JSX.AnchorHTMLAttributes<HTMLAnchorElement> & { source: Source }): JSX.Element => (
	<a
		{...omit(props, 'source', 'children')}
		href={safeUrl(props.source.url)}
		target='_blank'
		rel='noopener noreferrer'
		data-slot='source'
	>
		{props.children ?? props.source.title ?? sourceName(props.source.url)}
	</a>
)

const Sources = {
	Root,
	Provider,
	Frame: Trace.Frame,
	Trigger: Trace.Trigger,
	Content: Trace.Content,
	Source: Link,
}

export { sourceName, Sources, useSources }
export type { Source, SourcesContextValue, SourcesProps }
