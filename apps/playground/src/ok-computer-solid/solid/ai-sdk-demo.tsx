import { Chat, Checkpoint, Message, PromptInput, Suggestions, type ApprovalResponse } from '@journ/ok-computer-solid'
import { createAiChat, createChat } from '@journ/ok-computer-solid/ai-sdk'
import { Reasoning, Sources, Tool, type ToolState } from '@journ/bloom-solid'
import { SourceList } from './compose'
import { getToolName, isToolUIPart, lastAssistantMessageIsCompleteWithApprovalResponses, type UIMessage } from 'ai'
import { For, Show } from 'solid-js'

const script = createChat()
	.user('Why does the session test fail?')
	.assistant(({ writer }) => {
		writer.reasoning('The failure names the expiry branch, so I should read the comparison first.')
		writer
			.tool('read_file', { input: { path: 'src/session.ts' } })
			.sleep(700)
			.output({ line: 42, code: 'return now < expiresAt' })
		writer.text(
			'The expiry check uses `<` where the test expects `<=`. A session that expires **this millisecond** still counts as live.\n\n~~~ts\nreturn now < expiresAt\n~~~',
		)
		writer.sourceUrl({
			url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Less_than_or_equal',
			title: 'Less than or equal (<=)',
		})
	})
	.user('Fix the expiry check')
	.assistant(({ writer }) => {
		writer.text('I can change the comparison in `src/session.ts`.')
		writer.tool('edit_file', {
			input: { path: 'src/session.ts', replace: 'return now <= expiresAt' },
			needsApproval: true,
			output: { changed: 1 },
		})
	})
	.assistant(({ writer, toolCall }) => {
		writer.text(toolCall?.approved ? 'Done. The expiry test passes now.' : 'I left `src/session.ts` as it was.')
	})

const textOf = (message: UIMessage) => message.parts.flatMap(part => (part.type === 'text' ? [part.text] : [])).join('')

type Part = UIMessage['parts'][number]

const PartView = (props: { part: Part; streaming: boolean; onRespond: (response: ApprovalResponse) => void }) => (
	<>
		<Show when={props.part.type === 'reasoning' ? props.part : undefined}>
			{part => (
				<Reasoning.Root streaming={part().state === 'streaming'}>
					<Reasoning.Trigger />
					<Reasoning.Content>{part().text}</Reasoning.Content>
				</Reasoning.Root>
			)}
		</Show>
		<Show when={isToolUIPart(props.part) ? props.part : undefined}>
			{part => (
				<Tool.Root
					name={getToolName(part())}
					state={part().state as ToolState}
					streaming={props.streaming}
					input={part().input}
					output={part().state === 'output-available' ? part().output : undefined}
					errorText={part().errorText}
					approval={part().approval}
					onRespond={props.onRespond}
				>
					<Tool.Trigger />
					<Tool.Approval />
					<Tool.Content>
						<Tool.Input />
						<Tool.Output />
						<Tool.Error />
					</Tool.Content>
				</Tool.Root>
			)}
		</Show>
	</>
)

const Turn = (props: { message: UIMessage; streaming: boolean; onRespond: (response: ApprovalResponse) => void }) => {
	const sources = () =>
		props.message.parts.flatMap(part => (part.type === 'source-url' ? [{ url: part.url, title: part.title }] : []))
	return (
		<>
			<Message role={props.message.role} text={textOf(props.message)}>
				<For each={props.message.parts}>
					{part => <PartView part={part} streaming={props.streaming} onRespond={props.onRespond} />}
				</For>
			</Message>
			<Show when={sources().length}>
				<Sources.Root sources={sources()}>
					<Sources.Trigger />
					<Sources.Content>
						<SourceList />
					</Sources.Content>
				</Sources.Root>
			</Show>
		</>
	)
}

export const AiSdkConversation = () => {
	const chat = createAiChat({
		transport: script.transport({
			delayMs: 40,
			fallback: 'This scripted demo has no more turns. Restore the start to play it again.',
		}),
		sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
	})
	const busy = () => chat.status === 'submitted' || chat.status === 'streaming'
	const next = () => {
		const message = script.next(chat.messages)
		return message ? [textOf(message)] : []
	}
	const send = (text: string) => void chat.sendMessage({ text })
	const respond = (response: ApprovalResponse) => void chat.addToolApprovalResponse(response)
	return (
		<Chat
			footer={
				<>
					<Suggestions disabled={busy()} prompts={next()} onSelect={send} />
					<PromptInput
						attachments={false}
						streaming={busy()}
						onStop={() => void chat.stop()}
						onSubmit={({ text }) => send(text)}
					/>
				</>
			}
		>
			<Checkpoint
				label='Start of the scripted chat'
				disabled={!chat.messages.length}
				onRestore={() => {
					void chat.stop()
					chat.setMessages([])
				}}
			/>
			<For each={chat.messages}>
				{(message, index) => (
					<Turn message={message} streaming={busy() && index() === chat.messages.length - 1} onRespond={respond} />
				)}
			</For>
			<Show when={chat.error}>{error => <Message role='assistant' text={error().message} />}</Show>
		</Chat>
	)
}
