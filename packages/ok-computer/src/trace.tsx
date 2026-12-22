import { Content, Description, Disclosure, Line, Mark, Root, Title, Trigger, useTraceLine } from './trace-parts'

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

export { Trace, useTraceLine }
export type {
	DisclosureProps as TraceDisclosureProps,
	LineProps as TraceLineProps,
	TraceLineContextValue,
	TraceStatus,
} from './trace-parts'
