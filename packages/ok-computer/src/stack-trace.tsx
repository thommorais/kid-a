import { Content, Details, Frame, Root, Trigger, useStackTrace } from './stack-trace-parts'

const StackTrace: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Details: typeof Details
	Frame: typeof Frame
} = { Root, Trigger, Content, Details, Frame }

export { StackTrace, useStackTrace }
export type { RootProps as StackTraceProps, StackFrame, StackTraceContextValue } from './stack-trace-parts'
