import { Content, Description, Link, Root, Trigger, useInlineCitation } from './inline-citation-parts'

const InlineCitation: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Link: typeof Link
	Description: typeof Description
} = { Root, Trigger, Content, Link, Description }

export { InlineCitation, useInlineCitation }
export type { InlineCitationContextValue, RootProps as InlineCitationProps } from './inline-citation-parts'
