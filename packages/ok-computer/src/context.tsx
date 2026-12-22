import { Content, Meter, Root, Trigger, useContextUsage } from './context-parts'

const Context: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Meter: typeof Meter
} = { Root, Trigger, Content, Meter }

export { Context, useContextUsage }
export type { ContextUsageValue, RootProps as ContextProps } from './context-parts'
