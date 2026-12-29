import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { createSignal, flush, For } from 'solid-js'
import { describe, expect, it, onTestFinished } from 'vitest'
import { CodeBlock } from './code-block.jsx'
import { Plan, usePlan, type PlanStep } from './plan.jsx'
import { Queue, useQueue, type Todo } from './queue.jsx'
import { Sources, useSources } from './sources.jsx'
import { StackTrace, useStackTrace } from './stack-trace.jsx'
import { Terminal, useTerminal } from './terminal.jsx'
import { TestResults, useTestResults, useTestSuite, type TestSuite } from './test-results.jsx'

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	const ui = within(host)
	const button = (name: string | RegExp) => ui.getByRole('button', { name })
	return { host, ui, button }
}

describe('Terminal', () => {
	it('runs open, then reports the exit code', () => {
		const [code, setCode] = createSignal<number>()
		const Label = () => {
			const terminal = useTerminal()
			return (
				<>
					{terminal.state.status} {terminal.state.command} {terminal.state.exitCode ?? ''}
				</>
			)
		}
		const { button, host } = mount(() => (
			<Terminal.Root command='check' output='<img src=x>' exitCode={code()}>
				<Terminal.Trigger>
					<Label />
				</Terminal.Trigger>
				<Terminal.Content>
					<Terminal.Output>
						<CodeBlock.Code lineNumbers={false} />
					</Terminal.Output>
				</Terminal.Content>
			</Terminal.Root>
		))
		expect(button(/running check/).getAttribute('aria-expanded')).toBe('true')
		expect(host.querySelector('img')).toBeNull()
		expect(host.querySelector('code')?.textContent).toBe('<img src=x>')
		setCode(2)
		flush()
		expect(button(/error check 2/).getAttribute('data-status')).toBe('error')
		setCode(0)
		flush()
		expect(button(/done check 0/).getAttribute('data-status')).toBe('done')
	})

	it('leaves out empty output', () => {
		const { host } = mount(() => (
			<Terminal.Root command='ls' exitCode={0}>
				<Terminal.Output>
					<CodeBlock.Code />
				</Terminal.Output>
			</Terminal.Root>
		))
		expect(host.querySelector('[data-slot="code-block"]')).toBeNull()
	})
})

describe('TestResults', () => {
	const suites: TestSuite[] = [
		{
			name: 'api.ts',
			tests: [
				{ name: 'connect', status: 'failed', error: 'Timeout' },
				{ name: 'read', status: 'skipped' },
			],
		},
		{ name: 'db.ts', tests: [{ name: 'query', status: 'passed' }] },
	]

	it('counts tests and opens failed suites', () => {
		const Summary = () => {
			const results = useTestResults()
			const { passed, failed, skipped, total } = results.state.counts
			return (
				<>
					{results.state.status} {passed}/{failed}/{skipped}/{total}
				</>
			)
		}
		const SuiteName = () => <>{useTestSuite().state.suite.name}</>
		const { button, host } = mount(() => (
			<TestResults.Root suites={suites} defaultOpen>
				<TestResults.Trigger>
					<Summary />
				</TestResults.Trigger>
				<TestResults.Content>
					<For each={suites}>
						{suite => (
							<TestResults.Suite suite={suite}>
								<TestResults.SuiteTrigger>
									<SuiteName />
								</TestResults.SuiteTrigger>
								<TestResults.SuiteContent>
									<For each={suite.tests}>
										{test => (
											<>
												<TestResults.Case test={test}>{test.name}</TestResults.Case>
												<TestResults.Failure test={test}>
													<CodeBlock.Code lineNumbers={false} />
												</TestResults.Failure>
											</>
										)}
									</For>
								</TestResults.SuiteContent>
							</TestResults.Suite>
						)}
					</For>
				</TestResults.Content>
			</TestResults.Root>
		))
		expect(button('error 1/1/1/3').getAttribute('data-status')).toBe('error')
		expect(button('api.ts').getAttribute('aria-expanded')).toBe('true')
		expect(button('db.ts').getAttribute('aria-expanded')).toBe('false')
		const cases = [...host.querySelectorAll('[data-slot="trace-line"]')]
		expect(cases.map(line => line.getAttribute('data-status'))).toEqual(['error', 'skipped', 'done'])
		expect(host.querySelectorAll('[data-slot="code-block"]')).toHaveLength(1)
		expect(host.querySelector('code')?.textContent).toBe('Timeout')
	})
})

describe('StackTrace', () => {
	it('splits app frames from framework frames and links only safe URLs', () => {
		const Frames = (props: { external: boolean }) => {
			const trace = useStackTrace()
			return (
				<For each={props.external ? trace.state.frameworkFrames : trace.state.appFrames}>
					{frame => <StackTrace.Frame frame={frame} />}
				</For>
			)
		}
		const Message = () => <>{useStackTrace().state.message}</>
		const { host, button } = mount(() => (
			<StackTrace.Root error={'Oops\napp.ts:3\nnode_modules/pkg:1'} defaultOpen>
				<StackTrace.Trigger>
					<Message />
				</StackTrace.Trigger>
				<StackTrace.Content>
					<Frames external={false} />
					<Frames external />
				</StackTrace.Content>
			</StackTrace.Root>
		))
		expect(button('Oops').getAttribute('data-status')).toBe('error')
		const frames = [...host.querySelectorAll('[data-slot="stack-trace-frame"]')]
		expect(frames.map(frame => [frame.textContent, frame.hasAttribute('data-external')])).toEqual([
			['app.ts:3', false],
			['node_modules/pkg:1', true],
		])
	})

	it('uses given frames and drops unsafe links', () => {
		const { host } = mount(() => (
			<StackTrace.Root
				error={'TypeError: x\nfull details'}
				frames={[
					{ text: 'a.ts:1', url: 'https://example.org/a.ts' },
					{ text: 'b.ts:2', url: 'javascript:alert(1)' },
				]}
			>
				<StackTrace.Details />
				<For each={useStackTraceFrames()}>{frame => <StackTrace.Frame frame={frame} />}</For>
			</StackTrace.Root>
		))
		expect(host.querySelector('[data-slot="stack-trace-details"]')?.textContent).toBe('TypeError: x\nfull details')
		expect([...host.querySelectorAll('a')].map(link => link.getAttribute('href'))).toEqual(['https://example.org/a.ts'])
	})
})

const useStackTraceFrames = () => useStackTrace().state.frames

describe('Plan and Queue', () => {
	it('counts plan steps and stays open until they are done', () => {
		const [done, setDone] = createSignal(false)
		const steps = (): PlanStep[] => [
			{ title: 'Read', status: 'done' },
			{ title: 'Test', status: done() ? 'done' : 'running' },
		]
		const Count = () => {
			const plan = usePlan()
			return (
				<>
					{plan.state.done} of {plan.state.total}
				</>
			)
		}
		const { button, host } = mount(() => (
			<Plan.Root steps={steps()}>
				<Plan.Trigger>
					<Count />
				</Plan.Trigger>
				<Plan.Content>
					<For each={steps()}>{step => <Plan.Step step={step}>{step.title}</Plan.Step>}</For>
				</Plan.Content>
			</Plan.Root>
		))
		expect(button('1 of 2').getAttribute('aria-expanded')).toBe('true')
		expect(host.querySelectorAll('[data-slot="trace-line"][data-status=running]')).toHaveLength(1)
		setDone(true)
		flush()
		expect(button('2 of 2').getAttribute('aria-expanded')).toBe('false')
	})

	it('splits todos and marks the active one only while streaming', () => {
		const [streaming, setStreaming] = createSignal(true)
		const todos: Todo[] = [
			{ title: 'Update docs', status: 'in_progress' },
			{ title: 'Write tests', status: 'pending' },
			{ title: 'Read code', status: 'completed' },
		]
		const Lists = () => {
			const queue = useQueue()
			return (
				<>
					<For each={queue.state.pending}>{todo => <Queue.Todo todo={todo}>{todo.title}</Queue.Todo>}</For>
					<For each={queue.state.completed}>{todo => <Queue.Todo todo={todo}>{todo.title}</Queue.Todo>}</For>
				</>
			)
		}
		const { host } = mount(() => (
			<Queue.Root todos={todos} streaming={streaming()}>
				<Lists />
			</Queue.Root>
		))
		const statuses = () =>
			[...host.querySelectorAll('[data-slot="trace-line"]')].map(line => line.getAttribute('data-status'))
		expect(host.querySelector('[data-slot="queue"]')).not.toBeNull()
		expect(statuses()).toEqual(['running', 'pending', 'done'])
		setStreaming(false)
		flush()
		expect(statuses()).toEqual(['pending', 'pending', 'done'])
	})
})

describe('Sources', () => {
	it('deduplicates sources and drops unsafe links', () => {
		const Links = () => {
			const sources = useSources()
			return (
				<>
					<span>{sources.state.sources.length}</span>
					<For each={sources.state.sources}>{source => <Sources.Source source={source} />}</For>
				</>
			)
		}
		const { host, ui } = mount(() => (
			<Sources.Root
				defaultOpen
				sources={[
					{ url: 'javascript:alert(1)' },
					{ url: 'https://example.org/a', title: 'Example' },
					{ url: 'https://example.org/a' },
					{ url: 'https://docs.solidjs.com' },
				]}
			>
				<Sources.Trigger>Sources</Sources.Trigger>
				<Sources.Content>
					<Links />
				</Sources.Content>
			</Sources.Root>
		))
		expect(host.querySelector('span')?.textContent).toBe('2')
		const links = ui.getAllByRole('link')
		expect(links.map(link => [link.textContent, link.getAttribute('href')])).toEqual([
			['Example', 'https://example.org/a'],
			['docs.solidjs.com', 'https://docs.solidjs.com'],
		])
		expect(links[0]?.getAttribute('rel')).toBe('noopener noreferrer')
		expect(links[0]?.getAttribute('target')).toBe('_blank')
		fireEvent.click(ui.getByRole('button', { name: 'Sources' }))
		flush()
		expect(ui.getByRole('button', { name: 'Sources' }).getAttribute('aria-expanded')).toBe('false')
	})
})
