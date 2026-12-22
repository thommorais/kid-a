import { createChat, useAiChat } from '@journ/ok-computer/ai-sdk'
import type { ApprovalResponse } from '@journ/ok-computer/confirmation'
import type { ToolState } from '@journ/ok-computer/tool'
import { getToolName, isToolUIPart, lastAssistantMessageIsCompleteWithApprovalResponses, type UIMessage } from 'ai'
import { Composer, Prompts, Restore, Say, Shell, SourceList } from './compose'
import { kits, type KitProps, type Library } from './kit'

const script = createChat()
	.user('Why does the session test fail?')
	.assistant(({ writer }) => {
		writer.sleep(1500)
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

const transport = script.transport({
	delayMs: 40,
	fallback: 'This scripted demo has no more turns. Restore the start to play it again.',
})

const textOf = (message: UIMessage) =>
	message.parts.flatMap(part => (part.type === 'text' ? [part.text] : [])).join('\n\n')

const isEmptyReply = (message: UIMessage) =>
	message.role === 'assistant' &&
	message.parts.every(part => part.type === 'step-start' || ('text' in part && !part.text))

type Part = UIMessage['parts'][number]
type PartProps = KitProps & { part: Part; streaming: boolean; onRespond: (response: ApprovalResponse) => void }

const PartView = ({ ui: { Reasoning, Tool }, part, streaming, onRespond }: PartProps) => {
	if (part.type === 'reasoning')
		return (
			<Reasoning.Root streaming={part.state === 'streaming'}>
				<Reasoning.Trigger />
				<Reasoning.Content>{part.text}</Reasoning.Content>
			</Reasoning.Root>
		)
	if (!isToolUIPart(part)) return null
	return (
		<Tool.Root
			name={getToolName(part)}
			state={part.state as ToolState}
			streaming={streaming}
			input={part.input}
			output={part.state === 'output-available' ? part.output : undefined}
			errorText={part.errorText}
			approval={part.approval}
			onRespond={onRespond}
		>
			<Tool.Trigger />
			<Tool.Approval />
			<Tool.Content>
				<Tool.Input />
				<Tool.Output />
				<Tool.Error />
			</Tool.Content>
		</Tool.Root>
	)
}

type TurnProps = Omit<PartProps, 'part'> & { message: UIMessage }

const Turn = ({ message, ...props }: TurnProps) => {
	const { ui } = props
	const sources = message.parts.flatMap(part =>
		part.type === 'source-url' ? [{ url: part.url, title: part.title }] : [],
	)
	return (
		<>
			<Say ui={ui} role={message.role} text={textOf(message)}>
				{message.parts.map((part, index) => (
					// oxlint-disable-next-line react/no-array-index-key -- parts are only appended, and most have no id
					<PartView key={index} part={part} {...props} />
				))}
			</Say>
			{sources.length > 0 && (
				<ui.Sources.Root sources={sources}>
					<ui.Sources.Trigger />
					<ui.Sources.Content>
						<SourceList ui={ui} />
					</ui.Sources.Content>
				</ui.Sources.Root>
			)}
		</>
	)
}

const AiSdkConversation = ({ library }: { library: Library }) => {
	const ui = kits[library]
	const chat = useAiChat({
		transport,
		sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
	})
	const busy = chat.status === 'submitted' || chat.status === 'streaming'
	const next = script.next(chat.messages)
	const send = (text: string) => void chat.sendMessage({ text })
	return (
		<Shell
			ui={ui}
			footer={
				<>
					<Prompts ui={ui} disabled={busy} prompts={next ? [textOf(next)] : []} onSelect={send} />
					<Composer
						ui={ui}
						attachments={false}
						streaming={busy}
						onStop={() => void chat.stop()}
						onSubmit={({ text }) => send(text)}
					/>
				</>
			}
		>
			<Restore
				ui={ui}
				label='Start of the scripted chat'
				disabled={!chat.messages.length}
				onRestore={() => {
					void chat.stop()
					chat.setMessages([])
				}}
			/>
			{chat.messages.map((message, index) =>
				chat.pending && isEmptyReply(message) ? null : (
					<Turn
						key={message.id}
						ui={ui}
						message={message}
						streaming={busy && index === chat.messages.length - 1}
						onRespond={response => void chat.addToolApprovalResponse(response)}
					/>
				),
			)}
			{chat.pending && <ui.Chat.Pending />}
			{chat.error && <Say ui={ui} role='assistant' text={chat.error.message} />}
		</Shell>
	)
}

export { AiSdkConversation }
