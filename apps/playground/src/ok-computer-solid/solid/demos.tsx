import { render } from '@solidjs/web'
import { createSignal, For, onCleanup, Show } from 'solid-js'
import type { Prompt, TestSuite, ToolState } from '@journ/bloom-solid'
import { createCompose } from './compose'
import { kits, type Library } from './kit'
import { createAiSdkConversation } from './ai-sdk-demo'

const docs = {
	title: 'Solid documentation',
	url: 'https://docs.solidjs.com',
	description: 'Components, signals and fine-grained updates.',
}
const models = [
	{ value: 'quick', label: 'Quick' },
	{ value: 'deep', label: 'Deep' },
]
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
const todos = [
	{ title: 'Check expiry comparison', status: 'pending' },
	{ title: 'Verify session tests', status: 'completed' },
] as const
const questions = [
	{ id: 'detail', question: 'How much detail should the report include?', options: ['Summary', 'Full test log'] },
]

const createDemos = (library: Library) => {
	const ui = kits[library]
	const {
		ChainOfThought,
		Context,
		FileTree,
		InlineCitation,
		ModelSelector,
		Page,
		Plan,
		Questionnaire,
		Queue,
		Reasoning,
		Sources,
		StackTrace,
		Subagent,
		Task,
		Terminal,
		TestResults,
		Tool,
		Trace,
	} = ui
	const parts = createCompose(ui)
	const { Composer, Prompts, QueueSections, Restore, Say, Shell, SourceList, StackFrames } = parts
	const Conversation = () => {
		const [model, setModel] = createSignal('quick')
		const [effort, setEffort] = createSignal('medium')
		const [turns, setTurns] = createSignal<string[]>([])
		const [reply, setReply] = createSignal('')
		const [busy, setBusy] = createSignal(false)
		let timer: ReturnType<typeof setInterval> | undefined
		const stop = () => {
			clearInterval(timer)
			setBusy(false)
		}
		onCleanup(() => clearInterval(timer))
		const answer = () => {
			stop()
			const response =
				'This is a **local demo** using ' +
				model() +
				' mode and ' +
				effort() +
				' effort. Your message stayed in the browser.'
			setBusy(true)
			setReply('')
			let index = 0
			timer = setInterval(() => {
				index += 2
				setReply(response.slice(0, index))
				if (index >= response.length) stop()
			}, 55)
		}
		const send = ({ text, files }: Prompt) => {
			setTurns(list => [...list, text, ...files.map(file => file.name)].filter(Boolean))
			answer()
		}
		return (
			<Shell
				footer={
					<>
						<Prompts
							disabled={busy()}
							prompts={['Show the diff', 'Run the tests', 'Explain the change']}
							onSelect={text => send({ text, files: [] })}
						/>
						<Composer streaming={busy()} onStop={stop} onSubmit={send}>
							<ModelSelector.Root>
								<ModelSelector.Select aria-label='Model' options={models} value={model()} onValueChange={setModel} />
								<ModelSelector.Select aria-label='Reasoning effort' value={effort()} onValueChange={setEffort} />
							</ModelSelector.Root>
							<Context.Root limit={8192} used={1730}>
								<Context.Trigger />
								<Context.Content>
									<Context.Summary />
									<Context.Meter />
								</Context.Content>
							</Context.Root>
						</Composer>
					</>
				}
			>
				<Say role='user' text='How can we track unread messages in Solid?' />
				<Say
					role='assistant'
					text={
						'Use a **signal** for the unread count. Call the accessor in JSX so the badge updates when the count changes.\n\n~~~tsx\nconst [unread, setUnread] = createSignal(0)\nconst badge = <span>{unread()}</span>\n~~~'
					}
				>
					<Reasoning.Root duration={3}>
						<Reasoning.Trigger />
						<Reasoning.Content>Checked how the badge reads the current count.</Reasoning.Content>
					</Reasoning.Root>
				</Say>
				<div>
					More on signals{' '}
					<InlineCitation.Root url={docs.url} title={docs.title} description={docs.description}>
						<InlineCitation.Trigger />
						<InlineCitation.Content>
							<InlineCitation.Link />
							<InlineCitation.Description />
						</InlineCitation.Content>
					</InlineCitation.Root>
				</div>
				<Sources.Root sources={[docs]}>
					<Sources.Trigger />
					<Sources.Content>
						<SourceList />
					</Sources.Content>
				</Sources.Root>
				<Restore
					label='Initial answer'
					disabled={!turns().length}
					onRestore={() => {
						stop()
						setTurns([])
					}}
				/>
				<For each={turns()}>
					{(text, index) => (
						<>
							<Say role='user' text={text} />
							<Show
								when={index() === turns().length - 1}
								fallback={<Say role='assistant' text='Local demo complete.' />}
							>
								<Say role='assistant' text={reply()} onRetry={answer}>
									<Show when={busy()}>
										<Trace.Line status='running'>
											<Trace.Mark />
											<Trace.Title>Responding</Trace.Title>
										</Trace.Line>
									</Show>
								</Say>
							</Show>
						</>
					)}
				</For>
			</Shell>
		)
	}

	const Run = (props: { command: string; output: string; exitCode: number }) => (
		<Terminal.Root command={props.command} output={props.output} exitCode={props.exitCode}>
			<Terminal.Trigger />
			<Terminal.Content>
				<Terminal.Output />
			</Terminal.Content>
		</Terminal.Root>
	)

	const Work = () => {
		const [state, setState] = createSignal<ToolState>('approval-requested')
		const [selected, setSelected] = createSignal('src/session.ts')
		const [format, setFormat] = createSignal('')
		return (
			<Shell>
				<Say role='user' text='Review the session changes and check for regressions.' />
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
									<Run command='rg expires tests' exitCode={0} output='tests/session.test.ts' />
									<Subagent.Result>The expiry path has no test.</Subagent.Result>
								</Subagent.Content>
							</Subagent.Root>
						</ChainOfThought.Content>
					</ChainOfThought.Root>
					<FileTree.Root selected={selected()} onSelect={setSelected}>
						<FileTree.Nodes
							nodes={[
								{ path: 'src', children: [{ path: 'src/session.ts', status: 'modified' }] },
								{ path: 'tests', children: [{ path: 'tests/session.test.ts', status: 'added' }] },
							]}
						/>
					</FileTree.Root>
					<Plan.Root steps={steps}>
						<Plan.Trigger>Verify the patch</Plan.Trigger>
						<Plan.Content>
							<For each={steps}>{step => <Plan.Step step={step} />}</For>
						</Plan.Content>
					</Plan.Root>
					<Run command='pnpm test' output='1 test failed' exitCode={1} />
					<TestResults.Root suites={suites}>
						<TestResults.Trigger />
						<TestResults.Content>
							<For each={suites}>
								{suite => (
									<TestResults.Suite suite={suite}>
										<TestResults.SuiteTrigger />
										<TestResults.SuiteContent>
											<For each={suite.tests}>
												{test => (
													<>
														<TestResults.Case test={test} />
														<TestResults.Failure test={test} />
													</>
												)}
											</For>
										</TestResults.SuiteContent>
									</TestResults.Suite>
								)}
							</For>
						</TestResults.Content>
					</TestResults.Root>
					<StackTrace.Root
						error={'AssertionError: stale session\n at tests/session.test.ts:18\n at node_modules/test/runner.js:42'}
					>
						<StackTrace.Trigger />
						<StackTrace.Content>
							<StackFrames />
						</StackTrace.Content>
					</StackTrace.Root>
					<Queue.Root todos={todos}>
						<QueueSections />
					</Queue.Root>
				</Trace.Root>
				<Tool.Root
					name='edit expiry check'
					state={state()}
					input={{ file: selected() }}
					approval={{ id: 'demo' }}
					onRespond={({ approved }) => setState(approved ? 'output-available' : 'output-denied')}
					output={state() === 'output-available' ? 'Demo accepted' : undefined}
				>
					<Tool.Trigger />
					<Tool.Approval />
					<Tool.Content>
						<Tool.Input />
						<Tool.Output />
						<Tool.Error />
					</Tool.Content>
				</Tool.Root>
				<Show when={!format()} fallback={<Say role='user' text={format()} />}>
					<Questionnaire.Root questions={questions} onSubmit={answers => setFormat(answers.detail?.[0] ?? '')}>
						<For each={questions}>
							{question => (
								<Questionnaire.Question question={question}>
									<Questionnaire.Legend />
									<For each={question.options}>{option => <Questionnaire.Option option={option} />}</For>
								</Questionnaire.Question>
							)}
						</For>
						<Questionnaire.Submit />
					</Questionnaire.Root>
				</Show>
			</Shell>
		)
	}
	return { chat: Conversation, work: Work, 'ai-sdk': createAiSdkConversation(ui, parts), Page }
}

const cache = new Map<Library, ReturnType<typeof createDemos>>()
type Example = 'chat' | 'work' | 'ai-sdk'
export const mountDemo = (host: HTMLElement, example: Example, library: Library = 'bloom') => {
	const demos = cache.get(library) ?? createDemos(library)
	cache.set(library, demos)
	const { Page } = demos
	const Demo = demos[example]
	return render(
		() => (
			<Page.Root class='h-full min-h-0'>
				<Demo />
			</Page.Root>
		),
		host,
	)
}
