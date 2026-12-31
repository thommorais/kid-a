import { part } from '@journ/nude-solid/part'
import { Trace } from './trace.jsx'
import { createStatusContext, statusRoot, statusTrigger, statusContent } from './lib/status-disclosure.jsx'

const { Provider, use: useSubagent } = createStatusContext()
const Subagent = {
	Root: statusRoot(Provider),
	Provider,
	Frame: Trace.Frame,
	Trigger: statusTrigger(useSubagent),
	Content: statusContent(useSubagent),
	Task: part('div', 'subagent-task'),
	Result: part('div', 'subagent-result'),
}

export { Subagent, useSubagent }
export type {
	StatusDisclosureContextValue as SubagentContextValue,
	StatusDisclosureProps as SubagentProps,
} from './lib/status-disclosure.jsx'
