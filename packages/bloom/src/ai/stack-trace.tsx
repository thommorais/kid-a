import { Content, Details, Frame, Root, Trigger } from './stack-trace-parts'

const StackTrace: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Details: typeof Details
	Frame: typeof Frame
} = { Root, Trigger, Content, Details, Frame }

export { StackTrace }
export { useStackTrace } from '@journ/ok-computer/stack-trace'
export type { StackFrame, StackTraceContextValue, StackTraceProps } from '@journ/ok-computer/stack-trace'
