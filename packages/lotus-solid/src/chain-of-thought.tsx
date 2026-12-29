import { ChainOfThought as Nude, useChainOfThought } from '@journ/ok-computer-solid/chain-of-thought'
import { statusStep } from './lib/status-step.jsx'

const ChainOfThought = statusStep(Nude, useChainOfThought)

export { ChainOfThought, useChainOfThought }
export type { ChainOfThoughtContextValue, ChainOfThoughtProps } from '@journ/ok-computer-solid/chain-of-thought'
