'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import {
	countTests,
	testStatus,
	type TestCase,
	type TestCounts,
	type TestSuite,
	type TraceStatus,
} from '@journ/ok-computer-core/rules'
import type { JSX } from 'react'
import * as CodeBlock from './code-block-parts'
import { createStatusParts, type StatusParts } from './lib/status-disclosure'
import * as Trace from './trace-parts'

type DisclosureProps = Omit<Trace.DisclosureProps, 'autoOpen'>
type TestResultsContextValue = {
	state: { suites: readonly TestSuite[]; tests: readonly TestCase[]; counts: TestCounts; status: TraceStatus }
}
type TestSuiteContextValue = { state: { suite: TestSuite; counts: TestCounts; status: TraceStatus } }
type RootProps = DisclosureProps & { suites: readonly TestSuite[] }
type SuiteProps = DisclosureProps & { suite: TestSuite }

const [ResultsContext, useResultsContext] = createRequiredContext<TestResultsContextValue>('TestResults.Root')
const useTestResults: () => TestResultsContextValue = useResultsContext
const [SuiteContext, useSuiteContext] = createRequiredContext<TestSuiteContextValue>('TestResults.Suite')
const useTestSuite: () => TestSuiteContextValue = useSuiteContext

const Root = ({ suites, ...props }: RootProps): JSX.Element => {
	const tests = suites.flatMap(suite => suite.tests)
	const counts = countTests(tests)
	return (
		<ResultsContext value={{ state: { suites, tests, counts, status: counts.failed ? 'error' : 'done' } }}>
			<Trace.Disclosure data-slot='test-results' {...props} />
		</ResultsContext>
	)
}

const Suite = ({ suite, ...props }: SuiteProps): JSX.Element => {
	const counts = countTests(suite.tests)
	return (
		<SuiteContext value={{ state: { suite, counts, status: counts.failed ? 'error' : 'done' } }}>
			<Trace.Disclosure data-slot='test-suite' {...props} autoOpen={counts.failed > 0} />
		</SuiteContext>
	)
}

const parts: StatusParts = createStatusParts(useTestResults)
const suiteParts: StatusParts = createStatusParts(useTestSuite)
const Trigger: StatusParts['Trigger'] = parts.Trigger
const Content: StatusParts['Content'] = parts.Content
const SuiteTrigger: StatusParts['Trigger'] = suiteParts.Trigger
const SuiteContent: StatusParts['Content'] = suiteParts.Content

type CaseProps = Omit<Trace.LineProps, 'status'> & { test: TestCase }
type FailureProps = Omit<CodeBlock.RootProps, 'code'> & { test: TestCase }

const Case = ({ test, ...props }: CaseProps): JSX.Element => <Trace.Line {...props} status={testStatus(test)} />

const Failure = ({ test, ...props }: FailureProps): JSX.Element | null =>
	test.error ? <CodeBlock.Root data-test-failure='' {...props} code={test.error} /> : null

export { Case, Content, Failure, Root, Suite, SuiteContent, SuiteTrigger, Trigger, useTestResults, useTestSuite }
export type { CaseProps, FailureProps, RootProps, SuiteProps, TestResultsContextValue, TestSuiteContextValue }
export type { TestCase, TestCounts, TestSuite } from '@journ/ok-computer-core/rules'
