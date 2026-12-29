import { createStatusDisclosure } from './lib/status-disclosure.jsx'

const { compound: ChainOfThought, use: useChainOfThought } = createStatusDisclosure()

export { ChainOfThought, useChainOfThought }
export type {
	StatusDisclosureContextValue as ChainOfThoughtContextValue,
	StatusDisclosureProps as ChainOfThoughtProps,
} from './lib/status-disclosure.jsx'
