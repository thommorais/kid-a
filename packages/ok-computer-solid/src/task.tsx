import { Trace } from './trace.jsx'
import { createStatusContext, statusRoot, statusTrigger, statusContent } from './lib/status-disclosure.jsx'

const { Provider, use: useTask } = createStatusContext()
const Task = {
	Root: statusRoot(Provider),
	Provider,
	Frame: Trace.Frame,
	Trigger: statusTrigger(useTask),
	Content: statusContent(useTask),
}

export { Task, useTask }
export type {
	StatusDisclosureContextValue as TaskContextValue,
	StatusDisclosureProps as TaskProps,
} from './lib/status-disclosure.jsx'
