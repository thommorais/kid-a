import { Button, ChainOfThought, Reasoning, Subagent, Task, Trace } from '@journ/bloom-solid'
import { createSignal } from 'solid-js'

const TraceDemo = () => (
	<Trace.Root>
		<Trace.Line status='done'>
			<Trace.Mark />
			<Trace.Title>Read src/session.ts</Trace.Title>
		</Trace.Line>
		<Trace.Disclosure defaultOpen>
			<Trace.Trigger>
				<Trace.Line status='running'>
					<Trace.Mark />
					<Trace.Title>Run the session tests</Trace.Title>
					<Trace.Description>2 of 3</Trace.Description>
				</Trace.Line>
			</Trace.Trigger>
			<Trace.Content>
				<Trace.Line status='done'>
					<Trace.Mark />
					<Trace.Title>Creates a session</Trace.Title>
				</Trace.Line>
				<Trace.Line status='error'>
					<Trace.Mark />
					<Trace.Title>Expires an old session</Trace.Title>
				</Trace.Line>
				<Trace.Line status='pending'>
					<Trace.Mark />
					<Trace.Title>Refreshes a session</Trace.Title>
				</Trace.Line>
			</Trace.Content>
		</Trace.Disclosure>
		<Trace.Line status='denied'>
			<Trace.Mark />
			<Trace.Title>Delete the cache folder</Trace.Title>
		</Trace.Line>
		<Trace.Line status='skipped'>
			<Trace.Mark />
			<Trace.Title>Deploy the preview</Trace.Title>
		</Trace.Line>
	</Trace.Root>
)

const ReasoningDemo = () => {
	const [streaming, setStreaming] = createSignal(true)
	return (
		<>
			<Reasoning.Root streaming={streaming()} duration={streaming() ? undefined : 4}>
				<Reasoning.Trigger />
				<Reasoning.Content>
					The failure names the expiry branch, so I should read the comparison first. The test expects a session that
					expires this millisecond to be stale.
				</Reasoning.Content>
			</Reasoning.Root>
			<Button tone='outline' onClick={() => setStreaming(value => !value)}>
				{streaming() ? 'Finish thinking' : 'Think again'}
			</Button>
		</>
	)
}

const StepsDemo = () => {
	const [running, setRunning] = createSignal(true)
	return (
		<>
			<ChainOfThought.Root status={running() ? 'running' : 'done'}>
				<ChainOfThought.Trigger>Review the session patch</ChainOfThought.Trigger>
				<ChainOfThought.Content>
					<Task.Root status='done'>
						<Task.Trigger>Inspect session handling</Task.Trigger>
						<Task.Content>
							<Trace.Line status='done'>
								<Trace.Mark />
								<Trace.Title>Read src/session.ts</Trace.Title>
							</Trace.Line>
						</Task.Content>
					</Task.Root>
					<Subagent.Root status={running() ? 'running' : 'done'}>
						<Subagent.Trigger>{running() ? 'Running test reviewer' : 'Ran test reviewer'}</Subagent.Trigger>
						<Subagent.Content>
							<Subagent.Task>Find uncovered branches</Subagent.Task>
							<Subagent.Result>{running() ? 'Reading tests…' : 'The expiry path has no test.'}</Subagent.Result>
						</Subagent.Content>
					</Subagent.Root>
				</ChainOfThought.Content>
			</ChainOfThought.Root>
			<Button tone='outline' onClick={() => setRunning(value => !value)}>
				{running() ? 'Finish the review' : 'Run again'}
			</Button>
		</>
	)
}

export const aiPatternDemos = { trace: TraceDemo, reasoning: ReasoningDemo, steps: StepsDemo }
