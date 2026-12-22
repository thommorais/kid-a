import { Content, Root, Trigger } from './chain-of-thought-parts'

const ChainOfThought: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
} = { Root, Trigger, Content }

export { ChainOfThought }
export { useChainOfThought } from '@journ/ok-computer/chain-of-thought'
export type { ChainOfThoughtContextValue, ChainOfThoughtProps } from '@journ/ok-computer/chain-of-thought'
