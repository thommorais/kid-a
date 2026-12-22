# @journ/ok-computer

Unstyled chat and agent parts for React. They own behavior, state, focus and ARIA, and leave every visual decision to you.

Built on `@journ/nude`. `@journ/bloom` and `@journ/lotus` ship styled versions under `ai/`, for example `@journ/bloom/ai/chat`. `@journ/ok-computer-solid` is the SolidJS version.

## Install

```sh
pnpm add @journ/ok-computer react react-dom
```

The `ai-sdk` entry also needs the AI SDK:

```sh
pnpm add ai @ai-sdk/react
```

Each `@ai-sdk/react` release depends on one exact version of `ai`. Update both together, or your app installs two copies.

## Usage

```tsx
import { useAiChat } from '@journ/ok-computer/ai-sdk'
import { Chat } from '@journ/ok-computer/chat'
import { Message } from '@journ/ok-computer/message'
import { PromptInput } from '@journ/ok-computer/prompt-input'

function Conversation() {
	const chat = useAiChat()
	return (
		<Chat.Root>
			<Chat.Log>
				{chat.messages.map(message => (
					<Message.Root
						key={message.id}
						role={message.role}
						text={message.parts.map(part => (part.type === 'text' ? part.text : '')).join('')}
					>
						<Message.Content />
					</Message.Root>
				))}
				{chat.pending && <Chat.Pending>Thinking…</Chat.Pending>}
			</Chat.Log>
			<Chat.Footer>
				<PromptInput.Root
					streaming={chat.status === 'submitted' || chat.status === 'streaming'}
					onStop={() => void chat.stop()}
					onSubmit={({ text }) => void chat.sendMessage({ text })}
				>
					<PromptInput.Textarea />
					<PromptInput.Submit>Send</PromptInput.Submit>
				</PromptInput.Root>
			</Chat.Footer>
		</Chat.Root>
	)
}
```

This example sends text only and ignores attached files.

## Parts

Every pattern has its own entry, such as `@journ/ok-computer/tool`.

| Group   | Entries                                                                                                                    |
| ------- | -------------------------------------------------------------------------------------------------------------------------- |
| Chat    | `chat`, `message`, `checkpoint`, `suggestion`                                                                              |
| Input   | `prompt-input`, `attachment`, `model-selector`, `questionnaire`                                                            |
| Steps   | `trace`, `reasoning`, `chain-of-thought`, `task`, `subagent`, `plan`, `queue`                                              |
| Results | `tool`, `confirmation`, `code-block`, `terminal`, `test-results`, `stack-trace`, `file-tree`, `sources`, `inline-citation` |
| Usage   | `context`                                                                                                                  |

- Each part sets a `data-slot`. Status is on `data-status`, so you can style from CSS.
- Each pattern exports a hook, such as `useTool`, that gives custom parts the same state.
- Closed disclosures remove their content from the page. Nested disclosures return to their default state when the parent opens again.
- Links with an unsafe URL lose their `href`. Assistant markdown renders without raw HTML.

## AI SDK

`@journ/ok-computer/ai-sdk` has two exports:

- `useAiChat` takes the options of the AI SDK `useChat`. It adds `pending`, which is true from the send until the reply has something to show.
- `createChat` scripts a conversation and plays it through an AI SDK transport, for demos and tests. See `@journ/ok-computer-core`.
