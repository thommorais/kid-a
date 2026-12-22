import { Case, Content, Failure, Root, Suite, SuiteContent, SuiteTrigger, Trigger } from './test-results-parts'

const TestResults: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Suite: typeof Suite
	SuiteTrigger: typeof SuiteTrigger
	SuiteContent: typeof SuiteContent
	Case: typeof Case
	Failure: typeof Failure
} = { Root, Trigger, Content, Suite, SuiteTrigger, SuiteContent, Case, Failure }

export { TestResults }
export { useTestResults, useTestSuite } from '@journ/ok-computer/test-results'
export type {
	TestCase,
	TestCounts,
	TestResultsContextValue,
	TestResultsProps,
	TestSuite,
	TestSuiteContextValue,
	TestSuiteProps,
} from '@journ/ok-computer/test-results'
