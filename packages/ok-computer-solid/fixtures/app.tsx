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
	Trace,
	FileTree,
} from '@journ/ok-computer-solid'
import { PromptInput } from '@journ/ok-computer-solid/prompt-input'
import { createSignal } from 'solid-js'

export const App = () => {
	const [text, setText] = createSignal('')
	return (
		<Chat.Root>
			<Chat.Log>
				<Message.Root role='user' text='Review this patch'>
					<Message.Content />
				</Message.Root>
				<Message.Root role='assistant' text={'**Ready** ' + text()}>
					<Trace.Root>
						<Reasoning.Root duration={3}>
							<Reasoning.Trigger>Thought</Reasoning.Trigger>
							<Reasoning.Content>Read the patch.</Reasoning.Content>
						</Reasoning.Root>
						<Plan.Root steps={[{ title: 'Read patch', status: 'done' }]}>
							<Plan.Trigger>Review</Plan.Trigger>
							<Plan.Content>
								<Plan.Step step={{ title: 'Read patch', status: 'done' }}>Read patch</Plan.Step>
							</Plan.Content>
						</Plan.Root>
						<Tool.Root name='list' state='output-available' output={{ count: 1 }}>
							<Tool.Trigger>Ran list</Tool.Trigger>
							<Tool.Content>
								<Tool.Output>
									<CodeBlock.Code />
								</Tool.Output>
							</Tool.Content>
						</Tool.Root>
					</Trace.Root>
					<FileTree.Root>
						<FileTree.List>
							<FileTree.Folder node={{ path: 'docs' }}>
								<FileTree.FolderTrigger />
								<FileTree.FolderContent>
									<FileTree.List>
										<FileTree.File node={{ path: 'docs/index.md' }} />
									</FileTree.List>
								</FileTree.FolderContent>
							</FileTree.Folder>
						</FileTree.List>
					</FileTree.Root>
					<Sources.Root sources={[{ url: 'https://example.org' }]}>
						<Sources.Trigger>Sources</Sources.Trigger>
						<Sources.Content>
							<Sources.Source source={{ url: 'https://example.org' }} />
						</Sources.Content>
					</Sources.Root>
					<Context.Root used={10} limit={100}>
						<Context.Trigger>Context</Context.Trigger>
						<Context.Content>
							<Context.Meter />
						</Context.Content>
					</Context.Root>
					<Message.Content />
				</Message.Root>
			</Chat.Log>
			<Chat.Footer>
				<PromptInput.Root onSubmit={prompt => setText(prompt.text)}>
					<PromptInput.Textarea />
					<ModelSelector.Root>
						<ModelSelector.Select
							aria-label='Model'
							options={[{ value: 'small', label: 'Small' }]}
							value='small'
							onValueChange={() => {}}
						/>
						<ModelSelector.Select aria-label='Reasoning effort' value='medium' onValueChange={() => {}} />
					</ModelSelector.Root>
					<PromptInput.Submit>Send</PromptInput.Submit>
				</PromptInput.Root>
			</Chat.Footer>
		</Chat.Root>
	)
}
