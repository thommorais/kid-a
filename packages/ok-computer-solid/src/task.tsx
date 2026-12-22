import { createStatusDisclosure } from './lib/status-disclosure.jsx'

const { compound: Task, use: useTask } = createStatusDisclosure()

export { Task, useTask }
export type {
	StatusDisclosureContextValue as TaskContextValue,
	StatusDisclosureProps as TaskProps,
} from './lib/status-disclosure.jsx'
