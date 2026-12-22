import { ChainOfThought as BloomChainOfThought } from '@journ/bloom/ai/chain-of-thought'
import { Plan as BloomPlan } from '@journ/bloom/ai/plan'
import { Queue as BloomQueue } from '@journ/bloom/ai/queue'
import { Sources as BloomSources } from '@journ/bloom/ai/sources'
import { StackTrace as BloomStackTrace } from '@journ/bloom/ai/stack-trace'
import { Subagent as BloomSubagent } from '@journ/bloom/ai/subagent'
import { Task as BloomTask } from '@journ/bloom/ai/task'
import { Terminal as BloomTerminal } from '@journ/bloom/ai/terminal'
import { TestResults as BloomTestResults } from '@journ/bloom/ai/test-results'
import { Tool as BloomTool } from '@journ/bloom/ai/tool'
import { Trace as BloomTrace } from '@journ/bloom/ai/trace'
import { Page as BloomPage } from '@journ/bloom/page'
import { ChainOfThought as LotusChainOfThought } from '@journ/lotus/ai/chain-of-thought'
import { Plan as LotusPlan } from '@journ/lotus/ai/plan'
import { Queue as LotusQueue } from '@journ/lotus/ai/queue'
import { Sources as LotusSources } from '@journ/lotus/ai/sources'
import { StackTrace as LotusStackTrace } from '@journ/lotus/ai/stack-trace'
import { Subagent as LotusSubagent } from '@journ/lotus/ai/subagent'
import { Task as LotusTask } from '@journ/lotus/ai/task'
import { Terminal as LotusTerminal } from '@journ/lotus/ai/terminal'
import { TestResults as LotusTestResults } from '@journ/lotus/ai/test-results'
import { Tool as LotusTool } from '@journ/lotus/ai/tool'
import { Trace as LotusTrace } from '@journ/lotus/ai/trace'
import { Page as LotusPage } from '@journ/lotus/page'

const bloom = {
	ChainOfThought: BloomChainOfThought,
	Plan: BloomPlan,
	Queue: BloomQueue,
	Sources: BloomSources,
	StackTrace: BloomStackTrace,
	Subagent: BloomSubagent,
	Task: BloomTask,
	Terminal: BloomTerminal,
	TestResults: BloomTestResults,
	Tool: BloomTool,
	Trace: BloomTrace,
	Page: BloomPage,
}
type Kit = typeof bloom
const lotus: Kit = {
	ChainOfThought: LotusChainOfThought,
	Plan: LotusPlan,
	Queue: LotusQueue,
	Sources: LotusSources,
	StackTrace: LotusStackTrace,
	Subagent: LotusSubagent,
	Task: LotusTask,
	Terminal: LotusTerminal,
	TestResults: LotusTestResults,
	Tool: LotusTool,
	Trace: LotusTrace,
	Page: LotusPage,
}

const kits = { bloom, lotus }
type Library = keyof typeof kits

export { kits }
export type { Kit, Library }
