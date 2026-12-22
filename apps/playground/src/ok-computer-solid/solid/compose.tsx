import type { MessageRole, Prompt } from '@journ/bloom-solid'
import type { JSX } from '@solidjs/web'
import { For, Show } from 'solid-js'

import type { Kit } from './kit'

export const createCompose = (ui: Kit) => {
	const {
		Attachment,
		Chat,
		Checkpoint,
		Message,
		PromptInput,
		Queue,
		Sources,
		StackTrace,
		Suggestions,
		Trace,
		usePromptInput,
		useQueue,
		useSources,
		useStackTrace,
	} = ui
	const SourceList = () => {
		const sources = useSources()
		return <For each={sources.state.sources}>{source => <Sources.Source source={source} />}</For>
	}

	const StackFrames = () => {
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
								<Trace.Description>{String(trace.state.frameworkFrames.length)}</Trace.Description>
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

	const QueueSections = () => {
		const queue = useQueue()
		const section = (
			title: string,
			todos: () => readonly Parameters<typeof Queue.Todo>[0]['todo'][],
			open: boolean,
		) => (
			<Trace.Disclosure defaultOpen={open}>
				<Trace.Trigger>
					<Trace.Line>
						<Trace.Mark>{open ? '○' : '✓'}</Trace.Mark>
						<Trace.Title>{title}</Trace.Title>
						<Trace.Description>{String(todos().length)}</Trace.Description>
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

	const Files = () => {
		const prompt = usePromptInput()
		return (
			<Show when={prompt.state.files.length > 0}>
				<div class='flex flex-wrap gap-1.5'>
					<For each={prompt.state.files}>
						{(file, index) => (
							<Attachment.Root name={file.name} size={file.size} onRemove={() => prompt.actions.removeFile(index())}>
								<Attachment.Name />
								<Attachment.Size />
								<Attachment.Remove />
							</Attachment.Root>
						)}
					</For>
				</div>
			</Show>
		)
	}

	const Composer = (props: {
		streaming: boolean
		onStop: () => void
		onSubmit: (prompt: Prompt) => void
		attachments?: boolean
		children?: JSX.Element
	}) => (
		<PromptInput.Root streaming={props.streaming} onStop={props.onStop} onSubmit={props.onSubmit}>
			<Files />
			<PromptInput.Textarea placeholder='Ask a question…' />
			<PromptInput.Toolbar>
				<Show when={props.attachments !== false}>
					<PromptInput.Attach />
				</Show>
				{props.children}
				<Show when={props.streaming} fallback={<PromptInput.Submit />}>
					<PromptInput.Stop />
				</Show>
			</PromptInput.Toolbar>
		</PromptInput.Root>
	)

	const Prompts = (props: { prompts: readonly string[]; disabled: boolean; onSelect: (text: string) => void }) => (
		<Suggestions.Root disabled={props.disabled} onSelect={props.onSelect}>
			<For each={props.prompts}>{prompt => <Suggestions.Item prompt={prompt} />}</For>
		</Suggestions.Root>
	)

	const Restore = (props: { label: string; disabled: boolean; onRestore: () => void }) => (
		<Checkpoint.Root disabled={props.disabled} onRestore={props.onRestore}>
			<Checkpoint.Label>{props.label}</Checkpoint.Label>
			<Checkpoint.Restore />
		</Checkpoint.Root>
	)

	const Shell = (props: { footer?: JSX.Element; children: JSX.Element }) => (
		<Chat.Root>
			<Chat.Log>{props.children}</Chat.Log>
			<Chat.Footer>
				<Chat.Latest />
				{props.footer}
			</Chat.Footer>
		</Chat.Root>
	)

	const Say = (props: { role: MessageRole; text?: string; onRetry?: () => void; children?: JSX.Element }) => (
		<Message.Root role={props.role} text={props.text}>
			{props.children}
			<Message.Content />
			<Message.Actions>
				<Show when={props.role === 'assistant'}>
					<Message.Copy />
				</Show>
				<Show when={props.onRetry}>
					<Message.Action onClick={() => props.onRetry?.()}>Retry</Message.Action>
				</Show>
			</Message.Actions>
		</Message.Root>
	)
	return { SourceList, StackFrames, QueueSections, Composer, Prompts, Restore, Shell, Say }
}

export type Compose = ReturnType<typeof createCompose>
