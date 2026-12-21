import { Button, Reasoning, Trace } from '@journ/bloom-solid'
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

export const aiPatternDemos = { trace: TraceDemo, reasoning: ReasoningDemo }
