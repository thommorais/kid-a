import { Content, Result, Root, Task, Trigger } from './subagent-parts'

const Subagent: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Task: typeof Task
	Result: typeof Result
} = { Root, Trigger, Content, Task, Result }

export { Subagent }
export { useSubagent } from '@journ/ok-computer/subagent'
export type { SubagentContextValue, SubagentProps } from '@journ/ok-computer/subagent'
