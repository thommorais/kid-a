import { part } from '@journ/nude-solid/part'
import { createStatusDisclosure } from './lib/status-disclosure.jsx'

const { compound, use: useSubagent } = createStatusDisclosure()
const Subagent = {
	...compound,
	Task: part('div', 'subagent-task'),
	Result: part('div', 'subagent-result'),
}

export { Subagent, useSubagent }
export type {
	StatusDisclosureContextValue as SubagentContextValue,
	StatusDisclosureProps as SubagentProps,
} from './lib/status-disclosure.jsx'
