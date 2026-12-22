import { Content, Root, Source, Trigger, sourceName, useSources } from './sources-parts'

const Sources: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Source: typeof Source
} = { Root, Trigger, Content, Source }

export { Sources, sourceName, useSources }
export type { RootProps as SourcesProps, SourceItem as Source, SourcesContextValue } from './sources-parts'
