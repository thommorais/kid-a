import {
	Case,
	Content,
	Failure,
	Root,
	Suite,
	SuiteContent,
	SuiteTrigger,
	Trigger,
	useTestResults,
	useTestSuite,
} from './test-results-parts'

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

export { TestResults, useTestResults, useTestSuite }
export type {
	RootProps as TestResultsProps,
	SuiteProps as TestSuiteProps,
	TestCase,
	TestCounts,
	TestResultsContextValue,
	TestSuite,
	TestSuiteContextValue,
} from './test-results-parts'
