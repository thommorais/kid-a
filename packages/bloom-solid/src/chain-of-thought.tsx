import { ChainOfThought as Nude, useChainOfThought } from '@journ/ok-computer-solid/chain-of-thought'
import { statusTrigger } from './lib/status-step.jsx'
import { styledContent } from './lib/trace-parts.jsx'

const ChainOfThought = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame: Nude.Frame,
	Trigger: statusTrigger(Nude.Trigger, useChainOfThought),
	Content: styledContent(Nude.Content),
}

export { ChainOfThought, useChainOfThought }
export type { ChainOfThoughtContextValue, ChainOfThoughtProps } from '@journ/ok-computer-solid/chain-of-thought'
