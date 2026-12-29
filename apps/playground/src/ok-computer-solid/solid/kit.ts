import * as Bloom from '@journ/bloom-solid'
import * as Lotus from '@journ/lotus-solid'

type Kit = Pick<
	typeof Bloom,
	| 'Attachment'
	| 'ChainOfThought'
	| 'Chat'
	| 'Checkpoint'
	| 'Context'
	| 'FileTree'
	| 'InlineCitation'
	| 'Message'
	| 'ModelSelector'
	| 'Page'
	| 'Plan'
	| 'PromptInput'
	| 'Questionnaire'
	| 'Queue'
	| 'Reasoning'
	| 'Sources'
	| 'StackTrace'
	| 'Subagent'
	| 'Suggestions'
	| 'Task'
	| 'Terminal'
	| 'TestResults'
	| 'Tool'
	| 'Trace'
	| 'usePromptInput'
	| 'useQueue'
	| 'useSources'
	| 'useStackTrace'
>

const kits: Record<'bloom' | 'lotus', Kit> = { bloom: Bloom, lotus: Lotus }
type Library = keyof typeof kits

export { kits }
export type { Kit, Library }
