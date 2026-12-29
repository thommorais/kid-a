import { Content, Root, Source, Trigger } from './sources-parts'

const Sources: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Source: typeof Source
} = { Root, Trigger, Content, Source }

export { Sources }
export { sourceName, useSources } from '@journ/ok-computer/sources'
export type { Source, SourcesContextValue, SourcesProps } from '@journ/ok-computer/sources'
