'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { safeUrl, sourceName, uniqueSources, type Source as SourceItem } from '@journ/ok-computer-core/rules'
import type { ComponentPropsWithRef, JSX } from 'react'
import * as Trace from './trace-parts'

type SourcesContextValue = { state: { sources: readonly SourceItem[] } }
type RootProps = Omit<Trace.DisclosureProps, 'autoOpen'> & { sources: readonly SourceItem[] }

const [SourcesContext, useSourcesContext] = createRequiredContext<SourcesContextValue>('Sources.Root')
const useSources: () => SourcesContextValue = useSourcesContext

const Root = ({ sources, ...props }: RootProps): JSX.Element => (
	<SourcesContext value={{ state: { sources: uniqueSources(sources) } }}>
		<Trace.Disclosure data-slot='sources' {...props} />
	</SourcesContext>
)

const Trigger: typeof Trace.Trigger = Trace.Trigger
const Content: typeof Trace.Content = Trace.Content

type SourceProps = Omit<ComponentPropsWithRef<'a'>, 'href'> & { source: SourceItem }

const Source = ({ source, children, ...props }: SourceProps): JSX.Element => (
	<a data-slot='source' target='_blank' rel='noopener noreferrer' {...props} href={safeUrl(source.url)}>
		{children ?? source.title ?? sourceName(source.url)}
	</a>
)

export { Content, Root, Source, sourceName, Trigger, useSources }
export type { RootProps, SourceItem, SourceProps, SourcesContextValue }
