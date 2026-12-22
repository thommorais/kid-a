import { Content, Root, Trigger, useChainOfThought } from './chain-of-thought-parts'

const ChainOfThought: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
} = { Root, Trigger, Content }

export { ChainOfThought, useChainOfThought }
export type {
	ContextValue as ChainOfThoughtContextValue,
	RootProps as ChainOfThoughtProps,
} from './chain-of-thought-parts'
