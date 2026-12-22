import { Content, Meter, Root, Summary, Trigger } from './context-parts'

const Context: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Meter: typeof Meter
	Summary: typeof Summary
} = { Root, Trigger, Content, Meter, Summary }

export { Context }
export { useContextUsage } from '@journ/ok-computer/context'
export type { ContextProps, ContextUsageValue } from '@journ/ok-computer/context'
