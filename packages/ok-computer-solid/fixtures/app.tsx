import {
	Chat,
	Message,
	Reasoning,
	Plan,
	Tool,
	CodeBlock,
	Context,
	Sources,
	ModelSelector,
	TraceList,
	FileTree,
} from '@journ/ok-computer-solid'
import { PromptInput } from '@journ/ok-computer-solid/prompt-input'
import { createSignal } from 'solid-js'

export const App = () => {
	const [text, setText] = createSignal('')
	return (
		<Chat
			footer={
				<PromptInput onSubmit={prompt => setText(prompt.text)}>
					<ModelSelector
						models={[{ value: 'small', label: 'Small' }]}
						model='small'
						effort='medium'
						onEffortChange={() => {}}
						onModelChange={() => {}}
					/>
				</PromptInput>
			}
		>
			<Message role='user' text='Review this patch' />
			<Message role='assistant' text={'**Ready** ' + text()}>
				<TraceList>
					<Reasoning.Root duration={3}>
						<Reasoning.Trigger>Thought</Reasoning.Trigger>
						<Reasoning.Content>Read the patch.</Reasoning.Content>
					</Reasoning.Root>
					<Plan title='Review' steps={[{ title: 'Read patch', status: 'done' }]} />
					<Tool.Root name='list' state='output-available' output={{ count: 1 }}>
						<Tool.Trigger>Ran list</Tool.Trigger>
						<Tool.Content>
							<Tool.Output>
								<CodeBlock.Code />
							</Tool.Output>
						</Tool.Content>
					</Tool.Root>
				</TraceList>
				<FileTree files={[{ path: 'docs', children: [{ path: 'docs/index.md' }] }]} />
				<Sources sources={[{ url: 'https://example.org' }]} />
				<Context used={10} limit={100} />
			</Message>
		</Chat>
	)
}
