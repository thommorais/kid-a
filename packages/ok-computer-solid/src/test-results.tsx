import type { JSX } from '@solidjs/web'
import { For, Show } from 'solid-js'
import { LegacyCodeBlock as CodeBlock } from './lib/legacy-code.jsx'
import { TraceList, TraceCollapsible, TraceLine, type DisclosureProps } from './trace.jsx'
export type TestCase = { name: string; status: 'passed' | 'failed' | 'skipped'; error?: string }
export type TestSuite = { name: string; tests: readonly TestCase[] }
export type TestResultsProps = DisclosureProps & { suites: readonly TestSuite[] }
const summary = (tests: readonly TestCase[]) => {
	const count = (state: TestCase['status']) => tests.filter(test => test.status === state).length
	return (['passed', 'failed', 'skipped'] as const)
		.map(state => [count(state), state] as const)
		.filter(([n]) => n)
		.map(([n, state]) => n + ' ' + state)
		.join(', ')
}
const failed = (tests: readonly TestCase[]) => tests.some(test => test.status === 'failed')
export const TestResults = (props: TestResultsProps): JSX.Element => {
	const tests = () => props.suites.flatMap(suite => suite.tests)
	return (
		<TraceCollapsible
			{...props}
			title={'Ran ' + tests().length + (tests().length === 1 ? ' test' : ' tests')}
			status={failed(tests()) ? 'error' : 'done'}
			description={summary(tests())}
		>
			<TraceList>
				<For each={props.suites}>
					{suite => (
						<TraceCollapsible
							title={suite.name}
							autoOpen={failed(suite.tests)}
							description={summary(suite.tests)}
							status={failed(suite.tests) ? 'error' : 'done'}
						>
							<TraceList>
								<For each={suite.tests}>
									{test => (
										<>
											<TraceLine
												title={test.name}
												status={test.status === 'passed' ? 'done' : test.status === 'failed' ? 'error' : 'skipped'}
											/>
											<Show when={test.error}>
												<CodeBlock language='Error' code={test.error ?? ''} lineNumbers={false} />
											</Show>
										</>
									)}
								</For>
							</TraceList>
						</TraceCollapsible>
					)}
				</For>
			</TraceList>
		</TraceCollapsible>
	)
}
