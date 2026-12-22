import { Content, Label, Root, Trigger } from './reasoning-parts'

const Reasoning: {
	Root: typeof Root
	Label: typeof Label
	Trigger: typeof Trigger
	Content: typeof Content
} = { Root, Label, Trigger, Content }

export { Reasoning }
export { useReasoning } from '@journ/ok-computer/reasoning'
export type { ReasoningContextValue, ReasoningProps } from '@journ/ok-computer/reasoning'
