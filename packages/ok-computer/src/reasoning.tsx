import { Content, Root, Trigger, useReasoning } from './reasoning-parts'

const Reasoning: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
} = { Root, Trigger, Content }

export { Reasoning, useReasoning }
export type { ReasoningContextValue, RootProps as ReasoningProps } from './reasoning-parts'
