import { Subagent as Nude, useSubagent } from '@journ/ok-computer-solid/subagent'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { statusTrigger } from './lib/status-step.jsx'
import { styledContent } from './lib/trace-parts.jsx'

const SubagentTask = (props: ComponentProps<typeof Nude.Task>): JSX.Element => (
	<Nude.Task {...omit(props, 'class')} class={cn('text-sm/6 opacity-60', props.class)} />
)
const Result = (props: ComponentProps<typeof Nude.Result>): JSX.Element => (
	<Nude.Result {...omit(props, 'class')} class={cn('text-sm/6', props.class)} />
)
const Subagent = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame: Nude.Frame,
	Trigger: statusTrigger(Nude.Trigger, useSubagent),
	Content: styledContent(Nude.Content),
	Task: SubagentTask,
	Result,
}

export { Subagent, useSubagent }
export type { SubagentContextValue, SubagentProps } from '@journ/ok-computer-solid/subagent'
