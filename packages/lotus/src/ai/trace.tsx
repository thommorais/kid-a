import { Content, Description, Disclosure, Line, Mark, Root, Title, Trigger } from './trace-parts'

const Trace: {
	Root: typeof Root
	Line: typeof Line
	Mark: typeof Mark
	Title: typeof Title
	Description: typeof Description
	Disclosure: typeof Disclosure
	Trigger: typeof Trigger
	Content: typeof Content
} = { Root, Line, Mark, Title, Description, Disclosure, Trigger, Content }

export { Trace }
export { useTraceLine } from '@journ/ok-computer/trace'
export type { TraceDisclosureProps, TraceLineContextValue, TraceLineProps, TraceStatus } from '@journ/ok-computer/trace'
