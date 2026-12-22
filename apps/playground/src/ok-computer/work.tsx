import type { FileNode } from '@journ/ok-computer/file-tree'
import type { Question } from '@journ/ok-computer/questionnaire'
import { useQueue, type Todo } from '@journ/ok-computer/queue'
import { useStackTrace } from '@journ/ok-computer/stack-trace'
import type { TestSuite } from '@journ/ok-computer/test-results'
import type { ToolState } from '@journ/ok-computer/tool'
import { Fragment, useState, type ReactNode } from 'react'
import { Say, Shell, SourceList } from './compose'
import { kits, type KitProps, type Library } from './kit'

const steps = [
	{ title: 'Read changes', status: 'done' },
	{ title: 'Run tests', status: 'done' },
	{ title: 'Fix expiry', status: 'pending' },
] as const
const suites: TestSuite[] = [
	{
		name: 'session.test.ts',
		tests: [
			{ name: 'Creates a session', status: 'passed' },
			{ name: 'Expires an old session', status: 'failed', error: 'Expected false, received true' },
		],
	},
]
const todos: Todo[] = [
	{ title: 'Check expiry comparison', status: 'pending' },
	{ title: 'Verify session tests', status: 'completed' },
]
const docs = [{ url: 'https://react.dev', title: 'React documentation' }]

const files: FileNode[] = [
	{ path: 'src', children: [{ path: 'src/session.ts', status: 'modified' }] },
	{ path: 'tests', children: [{ path: 'tests/session.test.ts', status: 'added' }] },
]
const questions: Question[] = [
	{ id: 'detail', question: 'How much detail should the report include?', options: ['Summary', 'Full test log'] },
]

const Run = ({ ui: { Terminal }, ...props }: KitProps & { command: string; output: string; exitCode: number }) => (
	<Terminal.Root {...props}>
		<Terminal.Trigger />
		<Terminal.Content>
			<Terminal.Output />
		</Terminal.Content>
	</Terminal.Root>
)

type SectionProps = KitProps & { mark?: string; title: string; count: number; open?: boolean; children: ReactNode }

const Section = ({ ui: { Trace }, mark, title, count, open, children }: SectionProps) => (
	<Trace.Disclosure defaultOpen={open}>
		<Trace.Trigger>
			<Trace.Line>
				<Trace.Mark>{mark}</Trace.Mark>
				<Trace.Title>{title}</Trace.Title>
				<Trace.Description>{count}</Trace.Description>
			</Trace.Line>
		</Trace.Trigger>
		<Trace.Content>{children}</Trace.Content>
	</Trace.Disclosure>
)

const StackFrames = ({ ui }: KitProps) => {
	const { appFrames, frameworkFrames } = useStackTrace().state
	return (
		<>
			{appFrames.map(frame => (
				<ui.StackTrace.Frame key={frame.text} frame={frame} />
			))}
			<Section ui={ui} title='Framework frames' count={frameworkFrames.length}>
				{frameworkFrames.map(frame => (
					<ui.StackTrace.Frame key={frame.text} frame={frame} />
				))}
			</Section>
		</>
	)
}

const QueueSections = ({ ui }: KitProps) => {
	const { pending, completed } = useQueue().state
	const list = (items: readonly Todo[]) => items.map(todo => <ui.Queue.Todo key={todo.title} todo={todo} />)
	return (
		<>
			<Section ui={ui} mark='○' title='To do' count={pending.length} open>
				{list(pending)}
			</Section>
			<Section ui={ui} mark='✓' title='Completed' count={completed.length}>
				{list(completed)}
			</Section>
		</>
	)
}

const AgentWork = ({ library }: { library: Library }) => {
	const ui = kits[library]
	const {
		ChainOfThought,
		FileTree,
		Plan,
		Questionnaire,
		Queue,
		Sources,
		StackTrace,
		Subagent,
		Task,
		TestResults,
		Tool,
		Trace,
	} = ui
	const [state, setState] = useState<ToolState>('approval-requested')
	const [selected, setSelected] = useState('src/session.ts')
	const [format, setFormat] = useState('')
	return (
		<Shell ui={ui}>
			<Say ui={ui} role='user' text='Review the session changes and check for regressions.' />
			<Trace.Root>
				<ChainOfThought.Root defaultOpen>
					<ChainOfThought.Trigger>Reviewed two files</ChainOfThought.Trigger>
					<ChainOfThought.Content>
						<Task.Root status='done' defaultOpen>
							<Task.Trigger>Inspect session handling</Task.Trigger>
							<Task.Content>
								<Trace.Line status='done'>
									<Trace.Mark />
									<Trace.Title>Read src/session.ts</Trace.Title>
								</Trace.Line>
								<Trace.Line status='done'>
									<Trace.Mark />
									<Trace.Title>Read tests/session.test.ts</Trace.Title>
								</Trace.Line>
							</Task.Content>
						</Task.Root>
						<Subagent.Root status='done'>
							<Subagent.Trigger>Ran test reviewer</Subagent.Trigger>
							<Subagent.Content>
								<Subagent.Task>Find uncovered branches</Subagent.Task>
								<Run ui={ui} command='rg expires tests' exitCode={0} output='tests/session.test.ts' />
								<Subagent.Result>The expiry path has no test.</Subagent.Result>
							</Subagent.Content>
						</Subagent.Root>
					</ChainOfThought.Content>
				</ChainOfThought.Root>
				<FileTree.Root selected={selected} onSelect={setSelected}>
					<FileTree.Nodes nodes={files} />
				</FileTree.Root>
				<Plan.Root steps={steps}>
					<Plan.Trigger>Verify the patch</Plan.Trigger>
					<Plan.Content>
						{steps.map(step => (
							<Plan.Step key={step.title} step={step} />
						))}
					</Plan.Content>
				</Plan.Root>
				<Run ui={ui} command='pnpm test' output='1 test failed' exitCode={1} />
				<TestResults.Root suites={suites}>
					<TestResults.Trigger />
					<TestResults.Content>
						{suites.map(suite => (
							<TestResults.Suite key={suite.name} suite={suite}>
								<TestResults.SuiteTrigger />
								<TestResults.SuiteContent>
									{suite.tests.map(test => (
										<Fragment key={test.name}>
											<TestResults.Case test={test} />
											<TestResults.Failure test={test} />
										</Fragment>
									))}
								</TestResults.SuiteContent>
							</TestResults.Suite>
						))}
					</TestResults.Content>
				</TestResults.Root>
				<StackTrace.Root
					error={'AssertionError: stale session\n at tests/session.test.ts:18\n at node_modules/test/runner.js:42'}
				>
					<StackTrace.Trigger />
					<StackTrace.Content>
						<StackFrames ui={ui} />
					</StackTrace.Content>
				</StackTrace.Root>
				<Queue.Root todos={todos}>
					<QueueSections ui={ui} />
				</Queue.Root>
				<Sources.Root sources={docs}>
					<Sources.Trigger />
					<Sources.Content>
						<SourceList ui={ui} />
					</Sources.Content>
				</Sources.Root>
			</Trace.Root>
			<Tool.Root
				name='edit expiry check'
				state={state}
				input={{ file: selected }}
				approval={{ id: 'demo' }}
				onRespond={({ approved }) => setState(approved ? 'output-available' : 'output-denied')}
				output={state === 'output-available' ? 'Demo accepted' : undefined}
			>
				<Tool.Trigger />
				<Tool.Approval />
				<Tool.Content>
					<Tool.Input />
					<Tool.Output />
					<Tool.Error />
				</Tool.Content>
			</Tool.Root>
			{format ? (
				<Say ui={ui} role='user' text={format} />
			) : (
				<Questionnaire.Root questions={questions} onSubmit={answers => setFormat(answers.detail?.[0] ?? '')}>
					{questions.map(question => (
						<Questionnaire.Question key={question.id} question={question}>
							<Questionnaire.Legend />
							{question.options.map(option => (
								<Questionnaire.Option key={option} option={option} />
							))}
						</Questionnaire.Question>
					))}
					<Questionnaire.Submit />
				</Questionnaire.Root>
			)}
		</Shell>
	)
}

export { AgentWork }
