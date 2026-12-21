import { Queue, Sources, StackTrace, Trace, useQueue, useSources, useStackTrace } from '@journ/bloom-solid'
import { For, Show } from 'solid-js'

export const SourceList = () => {
	const sources = useSources()
	return <For each={sources.state.sources}>{source => <Sources.Source source={source} />}</For>
}

export const StackFrames = () => {
	const trace = useStackTrace()
	return (
		<>
			<For each={trace.state.appFrames}>{frame => <StackTrace.Frame frame={frame} />}</For>
			<Show when={trace.state.frameworkFrames.length > 0}>
				<Trace.Disclosure>
					<Trace.Trigger>
						<Trace.Line>
							<Trace.Mark />
							<Trace.Title>Framework frames</Trace.Title>
							<Trace.Description>{trace.state.frameworkFrames.length}</Trace.Description>
						</Trace.Line>
					</Trace.Trigger>
					<Trace.Content>
						<For each={trace.state.frameworkFrames}>{frame => <StackTrace.Frame frame={frame} />}</For>
					</Trace.Content>
				</Trace.Disclosure>
			</Show>
		</>
	)
}

export const QueueSections = () => {
	const queue = useQueue()
	const section = (title: string, todos: () => readonly Parameters<typeof Queue.Todo>[0]['todo'][], open: boolean) => (
		<Trace.Disclosure defaultOpen={open}>
			<Trace.Trigger>
				<Trace.Line>
					<Trace.Mark>{open ? '○' : '✓'}</Trace.Mark>
					<Trace.Title>{title}</Trace.Title>
					<Trace.Description>{todos().length}</Trace.Description>
				</Trace.Line>
			</Trace.Trigger>
			<Trace.Content>
				<For each={todos()}>{todo => <Queue.Todo todo={todo} />}</For>
			</Trace.Content>
		</Trace.Disclosure>
	)
	return (
		<>
			{section('To do', () => queue.state.pending, true)}
			{section('Completed', () => queue.state.completed, false)}
		</>
	)
}
