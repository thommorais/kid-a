import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CodeBlock } from './code-block'
import { Plan, usePlan, type PlanStep } from './plan'
import { Queue, useQueue, type Todo } from './queue'
import { Sources, useSources } from './sources'
import { StackTrace, useStackTrace } from './stack-trace'
import { Terminal, useTerminal } from './terminal'
import { TestResults, useTestResults, useTestSuite, type TestSuite } from './test-results'

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const lines = (container: HTMLElement) =>
	[...container.querySelectorAll('[data-slot="trace-line"]')].map(line => line.getAttribute('data-status'))

describe('Terminal', () => {
	it('runs open, then reports the exit code', () => {
		const Label = () => {
			const { state } = useTerminal()
			return `${state.status} ${state.command} ${state.exitCode ?? ''}`
		}
		const run = (exitCode?: number) => (
			<Terminal.Root command='check' output='<img src=x>' exitCode={exitCode}>
				<Terminal.Trigger>
					<Label />
				</Terminal.Trigger>
				<Terminal.Content>
					<Terminal.Output>
						<CodeBlock.Code lineNumbers={false} />
					</Terminal.Output>
				</Terminal.Content>
			</Terminal.Root>
		)
		const { container, rerender } = render(run())
		expect(button(/running check/).getAttribute('aria-expanded')).toBe('true')
		expect(container.querySelector('img')).toBeNull()
		expect(container.querySelector('code')?.textContent).toBe('<img src=x>')
		rerender(run(2))
		expect(button(/error check 2/).getAttribute('data-status')).toBe('error')
		rerender(run(0))
		expect(button(/done check 0/).getAttribute('data-status')).toBe('done')
	})

	it('leaves out empty output', () => {
		const { container } = render(
			<Terminal.Root command='ls' exitCode={0}>
				<Terminal.Output />
			</Terminal.Root>,
		)
		expect(container.querySelector('[data-slot="code-block"]')).toBeNull()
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
			const { status, counts } = useTestResults().state
			return `${status} ${counts.passed}/${counts.failed}/${counts.skipped}/${counts.total}`
		}
		const SuiteName = () => useTestSuite().state.suite.name
		const { container } = render(
			<TestResults.Root suites={suites} defaultOpen>
				<TestResults.Trigger>
					<Summary />
				</TestResults.Trigger>
				<TestResults.Content>
					{suites.map(suite => (
						<TestResults.Suite key={suite.name} suite={suite}>
							<TestResults.SuiteTrigger>
								<SuiteName />
							</TestResults.SuiteTrigger>
							<TestResults.SuiteContent>
								{suite.tests.map(test => (
									<div key={test.name}>
										<TestResults.Case test={test}>{test.name}</TestResults.Case>
										<TestResults.Failure test={test}>
											<CodeBlock.Code lineNumbers={false} />
										</TestResults.Failure>
									</div>
								))}
							</TestResults.SuiteContent>
						</TestResults.Suite>
					))}
				</TestResults.Content>
			</TestResults.Root>,
		)
		expect(button('error 1/1/1/3').getAttribute('data-status')).toBe('error')
		expect(button('api.ts').getAttribute('aria-expanded')).toBe('true')
		expect(button('db.ts').getAttribute('aria-expanded')).toBe('false')
		expect(lines(container)).toEqual(['error', 'skipped'])
		expect(container.querySelectorAll('[data-slot="code-block"]')).toHaveLength(1)
		expect(container.querySelector('code')?.textContent).toBe('Timeout')
	})
})

describe('StackTrace', () => {
	const Frames = () => {
		const { appFrames, frameworkFrames } = useStackTrace().state
		return [...appFrames, ...frameworkFrames].map(frame => <StackTrace.Frame key={frame.text} frame={frame} />)
	}

	it('marks framework frames', () => {
		const Message = () => useStackTrace().state.message
		const { container } = render(
			<StackTrace.Root error={'Oops\nnode_modules/pkg:1\napp.ts:3'} defaultOpen>
				<StackTrace.Trigger>
					<Message />
				</StackTrace.Trigger>
				<StackTrace.Content>
					<Frames />
				</StackTrace.Content>
			</StackTrace.Root>,
		)
		expect(button('Oops').getAttribute('data-status')).toBe('error')
		const frames = [...container.querySelectorAll('[data-slot="stack-trace-frame"]')]
		expect(frames.map(frame => [frame.textContent, frame.hasAttribute('data-external')])).toEqual([
			['app.ts:3', false],
			['node_modules/pkg:1', true],
		])
	})

	it('uses given frames and drops unsafe links', () => {
		const { container } = render(
			<StackTrace.Root
				error={'TypeError: x\nfull details'}
				frames={[
					{ text: 'a.ts:1', url: 'https://example.org/a.ts' },
					{ text: 'b.ts:2', url: 'javascript:alert(1)' },
				]}
			>
				<StackTrace.Details />
				<Frames />
			</StackTrace.Root>,
		)
		expect(container.querySelector('[data-slot="stack-trace-details"]')?.textContent).toBe('TypeError: x\nfull details')
		expect([...container.querySelectorAll('a')].map(link => link.getAttribute('href'))).toEqual([
			'https://example.org/a.ts',
		])
	})
})

describe('Plan and Queue', () => {
	it('counts plan steps and stays open until they are done', () => {
		const Count = () => {
			const { done, total } = usePlan().state
			return `${done} of ${total}`
		}
		const plan = (last: PlanStep['status']) => {
			const steps: PlanStep[] = [
				{ title: 'Read', status: 'done' },
				{ title: 'Test', status: last },
			]
			return (
				<Plan.Root steps={steps}>
					<Plan.Trigger>
						<Count />
					</Plan.Trigger>
					<Plan.Content>
						{steps.map(step => (
							<Plan.Step key={step.title} step={step}>
								{step.title}
							</Plan.Step>
						))}
					</Plan.Content>
				</Plan.Root>
			)
		}
		const { container, rerender } = render(plan('running'))
		expect(button('1 of 2').getAttribute('aria-expanded')).toBe('true')
		expect(lines(container)).toEqual(['done', 'running'])
		rerender(plan('done'))
		expect(button('2 of 2').getAttribute('aria-expanded')).toBe('false')
	})

	it('splits todos and marks the active one only while streaming', () => {
		const todos: Todo[] = [
			{ title: 'Read code', status: 'completed' },
			{ title: 'Update docs', status: 'in_progress' },
			{ title: 'Write tests', status: 'pending' },
		]
		const Lists = () => {
			const { pending, completed } = useQueue().state
			return [...pending, ...completed].map(todo => <Queue.Todo key={todo.title} todo={todo} />)
		}
		const queue = (streaming: boolean) => (
			<Queue.Root todos={todos} streaming={streaming}>
				<Lists />
			</Queue.Root>
		)
		const { container, rerender } = render(queue(true))
		expect(container.querySelector('[data-slot="queue"]')).not.toBeNull()
		expect(lines(container)).toEqual(['running', 'pending', 'done'])
		rerender(queue(false))
		expect(lines(container)).toEqual(['pending', 'pending', 'done'])
	})
})

describe('Sources', () => {
	it('deduplicates sources and drops unsafe links', () => {
		const Links = () => useSources().state.sources.map(source => <Sources.Source key={source.url} source={source} />)
		render(
			<Sources.Root
				defaultOpen
				sources={[
					{ url: 'javascript:alert(1)' },
					{ url: 'https://example.org/a', title: 'Example' },
					{ url: 'https://example.org/a' },
					{ url: 'https://react.dev' },
				]}
			>
				<Sources.Trigger>Sources</Sources.Trigger>
				<Sources.Content>
					<Links />
				</Sources.Content>
			</Sources.Root>,
		)
		const links = screen.getAllByRole('link')
		expect(links.map(link => [link.textContent, link.getAttribute('href')])).toEqual([
			['Example', 'https://example.org/a'],
			['react.dev', 'https://react.dev'],
		])
		expect(links[0]?.getAttribute('rel')).toBe('noopener noreferrer')
		expect(links[0]?.getAttribute('target')).toBe('_blank')
		fireEvent.click(button('Sources'))
		expect(button('Sources').getAttribute('aria-expanded')).toBe('false')
	})
})
