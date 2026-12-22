# @journ/ok-computer-core

Framework-free helpers shared by `@journ/ok-computer` (React) and `@journ/ok-computer-solid`. Most apps use one of those packages and do not import this one.

## Install

```sh
pnpm add @journ/ok-computer-core
```

`ai` is an optional peer dependency. The main entry uses its types. The `rules` entry does not need it.

## Scripted chats

`createChat` writes a conversation in code and streams it through an AI SDK transport, without a server or a model:

```ts
import { createChat } from '@journ/ok-computer-core'

const script = createChat()
	.user('Delete the old sessions')
	.assistant(({ writer }) => {
		writer.reasoning('I should ask before I delete anything.')
		writer.tool('delete_sessions', { input: { olderThan: '30d' }, needsApproval: true, output: { deleted: 12 } })
	})
	.assistant(({ writer, toolCall }) => {
		writer.text(toolCall?.approved ? 'Deleted 12 sessions.' : 'I kept them.')
	})

const transport = script.transport({ delayMs: 40 })
```

- A string streams as one text part. A callback writes text, reasoning, tool calls, sources, files and data.
- A callback after a tool call that needs approval runs when the user has answered.
- `script.get()` returns the messages, and `script.next(messages)` returns the next scripted user message.
- `transport` takes a `fallback` for messages after the script ends. Without it, the transport throws.

`isReplyPending({ status, messages })` tells if a reply is on its way with nothing to show yet.

## Rules

`@journ/ok-computer-core/rules` holds the plain functions behind the parts, such as `toolStatus`, `countTests`, `parseStack`, `safeUrl`, `uniqueSources`, `usagePercent` and `formatBytes`.

## Credits

The scripted chat is adapted from the shadcn/ui helpers under the MIT License. See [NOTICE.md](./NOTICE.md).
