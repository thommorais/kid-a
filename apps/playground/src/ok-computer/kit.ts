import { Attachment as BloomAttachment } from '@journ/bloom/ai/attachment'
import { ChainOfThought as BloomChainOfThought } from '@journ/bloom/ai/chain-of-thought'
import { Chat as BloomChat } from '@journ/bloom/ai/chat'
import { Checkpoint as BloomCheckpoint } from '@journ/bloom/ai/checkpoint'
import { Message as BloomMessage } from '@journ/bloom/ai/message'
import { ModelSelector as BloomModelSelector } from '@journ/bloom/ai/model-selector'
import { Plan as BloomPlan } from '@journ/bloom/ai/plan'
import { PromptInput as BloomPromptInput } from '@journ/bloom/ai/prompt-input'
import { Questionnaire as BloomQuestionnaire } from '@journ/bloom/ai/questionnaire'
import { Queue as BloomQueue } from '@journ/bloom/ai/queue'
import { Reasoning as BloomReasoning } from '@journ/bloom/ai/reasoning'
import { Sources as BloomSources } from '@journ/bloom/ai/sources'
import { StackTrace as BloomStackTrace } from '@journ/bloom/ai/stack-trace'
import { Subagent as BloomSubagent } from '@journ/bloom/ai/subagent'
import { Suggestions as BloomSuggestions } from '@journ/bloom/ai/suggestion'
import { Task as BloomTask } from '@journ/bloom/ai/task'
import { Terminal as BloomTerminal } from '@journ/bloom/ai/terminal'
import { TestResults as BloomTestResults } from '@journ/bloom/ai/test-results'
import { Tool as BloomTool } from '@journ/bloom/ai/tool'
import { Trace as BloomTrace } from '@journ/bloom/ai/trace'
import { Context as BloomContext } from '@journ/bloom/ai/context'
import { FileTree as BloomFileTree } from '@journ/bloom/ai/file-tree'
import { InlineCitation as BloomInlineCitation } from '@journ/bloom/ai/inline-citation'
import { Page as BloomPage } from '@journ/bloom/page'
import { Attachment as LotusAttachment } from '@journ/lotus/ai/attachment'
import { ChainOfThought as LotusChainOfThought } from '@journ/lotus/ai/chain-of-thought'
import { Chat as LotusChat } from '@journ/lotus/ai/chat'
import { Checkpoint as LotusCheckpoint } from '@journ/lotus/ai/checkpoint'
import { Message as LotusMessage } from '@journ/lotus/ai/message'
import { ModelSelector as LotusModelSelector } from '@journ/lotus/ai/model-selector'
import { Plan as LotusPlan } from '@journ/lotus/ai/plan'
import { PromptInput as LotusPromptInput } from '@journ/lotus/ai/prompt-input'
import { Questionnaire as LotusQuestionnaire } from '@journ/lotus/ai/questionnaire'
import { Queue as LotusQueue } from '@journ/lotus/ai/queue'
import { Reasoning as LotusReasoning } from '@journ/lotus/ai/reasoning'
import { Sources as LotusSources } from '@journ/lotus/ai/sources'
import { StackTrace as LotusStackTrace } from '@journ/lotus/ai/stack-trace'
import { Subagent as LotusSubagent } from '@journ/lotus/ai/subagent'
import { Suggestions as LotusSuggestions } from '@journ/lotus/ai/suggestion'
import { Task as LotusTask } from '@journ/lotus/ai/task'
import { Terminal as LotusTerminal } from '@journ/lotus/ai/terminal'
import { TestResults as LotusTestResults } from '@journ/lotus/ai/test-results'
import { Tool as LotusTool } from '@journ/lotus/ai/tool'
import { Trace as LotusTrace } from '@journ/lotus/ai/trace'
import { Context as LotusContext } from '@journ/lotus/ai/context'
import { FileTree as LotusFileTree } from '@journ/lotus/ai/file-tree'
import { InlineCitation as LotusInlineCitation } from '@journ/lotus/ai/inline-citation'
import { Page as LotusPage } from '@journ/lotus/page'

const bloom = {
	Attachment: BloomAttachment,
	ChainOfThought: BloomChainOfThought,
	Chat: BloomChat,
	Checkpoint: BloomCheckpoint,
	Message: BloomMessage,
	ModelSelector: BloomModelSelector,
	Plan: BloomPlan,
	PromptInput: BloomPromptInput,
	Questionnaire: BloomQuestionnaire,
	Queue: BloomQueue,
	Reasoning: BloomReasoning,
	Sources: BloomSources,
	StackTrace: BloomStackTrace,
	Subagent: BloomSubagent,
	Suggestions: BloomSuggestions,
	Task: BloomTask,
	Terminal: BloomTerminal,
	TestResults: BloomTestResults,
	Tool: BloomTool,
	Trace: BloomTrace,
	Context: BloomContext,
	FileTree: BloomFileTree,
	InlineCitation: BloomInlineCitation,
	Page: BloomPage,
}
type Kit = typeof bloom
const lotus: Kit = {
	Attachment: LotusAttachment,
	ChainOfThought: LotusChainOfThought,
	Chat: LotusChat,
	Checkpoint: LotusCheckpoint,
	Message: LotusMessage,
	ModelSelector: LotusModelSelector,
	Plan: LotusPlan,
	PromptInput: LotusPromptInput,
	Questionnaire: LotusQuestionnaire,
	Queue: LotusQueue,
	Reasoning: LotusReasoning,
	Sources: LotusSources,
	StackTrace: LotusStackTrace,
	Subagent: LotusSubagent,
	Suggestions: LotusSuggestions,
	Task: LotusTask,
	Terminal: LotusTerminal,
	TestResults: LotusTestResults,
	Tool: LotusTool,
	Trace: LotusTrace,
	Context: LotusContext,
	FileTree: LotusFileTree,
	InlineCitation: LotusInlineCitation,
	Page: LotusPage,
}

const kits = { bloom, lotus }
type Library = keyof typeof kits
type KitProps = { ui: Kit }

export { kits }
export type { Kit, KitProps, Library }
