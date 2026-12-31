import { Trace } from './trace.jsx'
import { createStatusContext, statusRoot, statusTrigger, statusContent } from './lib/status-disclosure.jsx'

const { Provider, use: useChainOfThought } = createStatusContext()
const ChainOfThought = {
	Root: statusRoot(Provider),
	Provider,
	Frame: Trace.Frame,
	Trigger: statusTrigger(useChainOfThought),
	Content: statusContent(useChainOfThought),
}

export { ChainOfThought, useChainOfThought }
export type {
	StatusDisclosureContextValue as ChainOfThoughtContextValue,
	StatusDisclosureProps as ChainOfThoughtProps,
} from './lib/status-disclosure.jsx'
