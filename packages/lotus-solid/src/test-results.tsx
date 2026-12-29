import {
	TestResults as Nude,
	useTestResults,
	useTestSuite,
	type TestCounts,
} from '@journ/ok-computer-solid/test-results'
import { lineItem, lineTrigger } from './lib/line-parts.jsx'
import { styledContent } from './lib/trace-parts.jsx'
import { valueFrame } from './lib/value-frame.jsx'

const summary = (counts: TestCounts) =>
	(['passed', 'failed', 'skipped'] as const)
		.filter(key => counts[key])
		.map(key => `${counts[key]} ${key}`)
		.join(', ')

const TestResults = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame: Nude.Frame,
	Trigger: lineTrigger(Nude.Trigger, () => {
		const context = useTestResults()
		return {
			status: () => context.state.status,
			title: () => `Ran ${context.state.counts.total} ${context.state.counts.total === 1 ? 'test' : 'tests'}`,
			description: () => summary(context.state.counts),
		}
	}),
	Content: styledContent(Nude.Content),
	Suite: Nude.Suite,
	SuiteProvider: Nude.SuiteProvider,
	SuiteTrigger: lineTrigger(Nude.SuiteTrigger, () => {
		const context = useTestSuite()
		return {
			status: () => context.state.status,
			title: () => context.state.suite.name,
			description: () => summary(context.state.counts),
		}
	}),
	SuiteContent: styledContent(Nude.SuiteContent),
	Case: lineItem(Nude.Case, props => props.test.name),
	Failure: valueFrame(Nude.Failure, 'Error'),
}

export { TestResults, useTestResults, useTestSuite }
export type {
	TestCase,
	TestCounts,
	TestResultsContextValue,
	TestResultsProps,
	TestSuite,
	TestSuiteContextValue,
	TestSuiteProps,
} from '@journ/ok-computer-solid/test-results'
