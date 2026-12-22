import { Content, Result, Root, Task, Trigger, useSubagent } from './subagent-parts'

const Subagent: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Task: typeof Task
	Result: typeof Result
} = { Root, Trigger, Content, Task, Result }

export { Subagent, useSubagent }
export type { ContextValue as SubagentContextValue, RootProps as SubagentProps } from './subagent-parts'
