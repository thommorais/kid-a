import { Content, Description, Link, Root, Trigger } from './inline-citation-parts'

const InlineCitation: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Link: typeof Link
	Description: typeof Description
} = { Root, Trigger, Content, Link, Description }

export { InlineCitation }
export { useInlineCitation } from '@journ/ok-computer/inline-citation'
export type { InlineCitationContextValue, InlineCitationProps } from '@journ/ok-computer/inline-citation'
