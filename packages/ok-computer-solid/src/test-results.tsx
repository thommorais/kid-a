import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show, type ParentProps } from 'solid-js'
import { CodeBlock } from './code-block.jsx'
import { createPartContext } from './lib/part-context.jsx'
import { createStatusParts } from './lib/status-disclosure.jsx'
import { Trace, type TraceStatus } from './trace.jsx'

type TestCase = { name: string; status: 'passed' | 'failed' | 'skipped'; error?: string }
type TestSuite = { name: string; tests: readonly TestCase[] }
type TestCounts = { passed: number; failed: number; skipped: number; total: number }

const countTests = (tests: readonly TestCase[]): TestCounts => {
	const count = (status: TestCase['status']) => tests.filter(test => test.status === status).length
	return { passed: count('passed'), failed: count('failed'), skipped: count('skipped'), total: tests.length }
}
const testStatus = (test: TestCase): TraceStatus =>
	test.status === 'passed' ? 'done' : test.status === 'failed' ? 'error' : 'skipped'

type DisclosureProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }
type TestResultsContextValue = {
	state: {
		readonly suites: readonly TestSuite[]
		readonly tests: readonly TestCase[]
		readonly counts: TestCounts
		readonly status: TraceStatus
	}
}
type TestResultsProps = ParentProps<DisclosureProps & { suites: readonly TestSuite[] }>
type TestSuiteContextValue = {
	state: { readonly suite: TestSuite; readonly counts: TestCounts; readonly status: TraceStatus }
}
type TestSuiteProps = ParentProps<DisclosureProps & { suite: TestSuite }>

const { Provider, use: useTestResults } = createPartContext<TestResultsContextValue>()
const { Provider: SuiteProvider, use: useTestSuite } = createPartContext<TestSuiteContextValue>()

const Root = (props: TestResultsProps): JSX.Element => {
	const tests = () => props.suites.flatMap(suite => suite.tests)
	const counts = () => countTests(tests())
	return (
		<Provider
			state={{
				get suites() {
					return props.suites
				},
				get tests() {
					return tests()
				},
				get counts() {
					return counts()
				},
				get status() {
					return counts().failed ? 'error' : 'done'
				},
			}}
		>
			<Trace.Disclosure open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
				{props.children}
			</Trace.Disclosure>
		</Provider>
	)
}

const Suite = (props: TestSuiteProps): JSX.Element => {
	const counts = () => countTests(props.suite.tests)
	return (
		<SuiteProvider
			state={{
				get suite() {
					return props.suite
				},
				get counts() {
					return counts()
				},
				get status() {
					return counts().failed ? 'error' : 'done'
				},
			}}
		>
			<Trace.Disclosure
				open={props.open}
				defaultOpen={props.defaultOpen}
				onOpenChange={props.onOpenChange}
				autoOpen={counts().failed > 0}
			>
				{props.children}
			</Trace.Disclosure>
		</SuiteProvider>
	)
}

const Case = (props: Omit<ComponentProps<typeof Trace.Line>, 'status'> & { test: TestCase }): JSX.Element => (
	<Trace.Line {...omit(props, 'test')} status={testStatus(props.test)} />
)

const Failure = (props: Omit<ComponentProps<typeof CodeBlock.Root>, 'code'> & { test: TestCase }): JSX.Element => (
	<Show when={props.test.error}>
		{error => <CodeBlock.Root {...omit(props, 'test')} code={error()} data-test-failure='' />}
	</Show>
)

const suiteParts = createStatusParts(useTestSuite)
const TestResults = {
	Root,
	Provider,
	Frame: Trace.Frame,
	...createStatusParts(useTestResults),
	Suite,
	SuiteProvider,
	SuiteTrigger: suiteParts.Trigger,
	SuiteContent: suiteParts.Content,
	Case,
	Failure,
}

export { countTests, TestResults, testStatus, useTestResults, useTestSuite }
export type {
	TestCase,
	TestCounts,
	TestResultsContextValue,
	TestResultsProps,
	TestSuite,
	TestSuiteContextValue,
	TestSuiteProps,
}
