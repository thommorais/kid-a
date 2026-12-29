'use client'

import * as Nude from '@journ/ok-computer/test-results-parts'
import { cn } from '../lib/cn'
import { traceLine } from './lib/classes'
import { LineBody, lineTrigger } from './lib/line-parts'
import { styledContent, styledRoot, type ContentPart, type TriggerPart } from './lib/shell'
import { valueFrame } from './lib/value-frame'

const summary = (counts: Nude.TestCounts) =>
	(['passed', 'failed', 'skipped'] as const)
		.filter(key => counts[key])
		.map(key => `${counts[key]} ${key}`)
		.join(', ')

const Root: typeof Nude.Root = styledRoot(Nude.Root)
const Trigger: TriggerPart = lineTrigger(Nude.Trigger, () => {
	const { status, counts } = Nude.useTestResults().state
	return {
		status,
		title: `Ran ${counts.total} ${counts.total === 1 ? 'test' : 'tests'}`,
		description: summary(counts),
	}
})
const Content: ContentPart = styledContent(Nude.Content)

const Suite: typeof Nude.Suite = styledRoot(Nude.Suite)
const SuiteTrigger: TriggerPart = lineTrigger(Nude.SuiteTrigger, () => {
	const { status, counts, suite } = Nude.useTestSuite().state
	return { status, title: suite.name, description: summary(counts) }
})
const SuiteContent: ContentPart = styledContent(Nude.SuiteContent)

const Case: typeof Nude.Case = ({ className, children, ...props }) => (
	<Nude.Case {...props} className={cn(traceLine, className)}>
		<LineBody title={children ?? props.test.name} />
	</Nude.Case>
)
const Failure: typeof Nude.Failure = valueFrame(Nude.Failure, 'Error')

export { Case, Content, Failure, Root, Suite, SuiteContent, SuiteTrigger, Trigger }
