import type { MessageRole } from '@journ/ok-computer/message'
import { usePromptInput, type Prompt } from '@journ/ok-computer/prompt-input'
import { useSources } from '@journ/ok-computer/sources'
import type { ReactNode } from 'react'
import type { KitProps } from './kit'

const Files = ({ ui: { Attachment } }: KitProps) => {
	const { state, actions } = usePromptInput()
	if (!state.files.length) return null
	return (
		<div className='flex flex-wrap gap-1.5'>
			{state.files.map((file, index) => (
				<Attachment.Root
					key={`${file.name}-${file.lastModified}`}
					name={file.name}
					size={file.size}
					onRemove={() => actions.removeFile(index)}
				>
					<Attachment.Name />
					<Attachment.Size />
					<Attachment.Remove />
				</Attachment.Root>
			))}
		</div>
	)
}

type ComposerProps = KitProps & {
	streaming: boolean
	onStop: () => void
	onSubmit: (prompt: Prompt) => void
	attachments?: boolean
	children?: ReactNode
}

const Composer = ({ ui, streaming, onStop, onSubmit, attachments = true, children }: ComposerProps) => {
	const { PromptInput } = ui
	return (
		<PromptInput.Root streaming={streaming} onStop={onStop} onSubmit={onSubmit}>
			<Files ui={ui} />
			<PromptInput.Textarea placeholder='Ask a question…' />
			<PromptInput.Toolbar>
				{attachments && <PromptInput.Attach />}
				{children}
				{streaming ? <PromptInput.Stop /> : <PromptInput.Submit />}
			</PromptInput.Toolbar>
		</PromptInput.Root>
	)
}

type PromptsProps = KitProps & { prompts: readonly string[]; disabled: boolean; onSelect: (text: string) => void }

const Prompts = ({ ui: { Suggestions }, prompts, ...props }: PromptsProps) => (
	<Suggestions.Root {...props}>
		{prompts.map(prompt => (
			<Suggestions.Item key={prompt} prompt={prompt} />
		))}
	</Suggestions.Root>
)

type RestoreProps = KitProps & { label: string; disabled: boolean; onRestore: () => void }

const Restore = ({ ui: { Checkpoint }, label, ...props }: RestoreProps) => (
	<Checkpoint.Root {...props}>
		<Checkpoint.Label>{label}</Checkpoint.Label>
		<Checkpoint.Restore />
	</Checkpoint.Root>
)

const Shell = ({ ui: { Chat, Page }, footer, children }: KitProps & { footer?: ReactNode; children: ReactNode }) => (
	<Page.Root className='h-full min-h-0'>
		<Chat.Root>
			<Chat.Log>{children}</Chat.Log>
			<Chat.Footer>
				<Chat.Latest />
				{footer}
			</Chat.Footer>
		</Chat.Root>
	</Page.Root>
)

type SayProps = KitProps & { role: MessageRole; text?: string; onRetry?: () => void; children?: ReactNode }

const Say = ({ ui: { Message }, role, text, onRetry, children }: SayProps) => (
	<Message.Root role={role} text={text}>
		{children}
		<Message.Content />
		<Message.Actions>
			{role === 'assistant' && <Message.Copy />}
			{onRetry && <Message.Action onClick={onRetry}>Retry</Message.Action>}
		</Message.Actions>
	</Message.Root>
)

const SourceList = ({ ui: { Sources } }: KitProps) =>
	useSources().state.sources.map(source => <Sources.Source key={source.url} source={source} />)

export { Composer, Prompts, Restore, Say, Shell, SourceList }
