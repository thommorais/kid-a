# @journ/pb-solid

SolidJS 2 primitives for `@journ/pb`. Each primitive opens a live list, record or presence, opens it again when its query changes, and disposes it with its owner. The state is a Solid accessor.

## Install

```sh
pnpm add @journ/pb-solid @journ/pb pocketbase solid-js
```

## Usage

```tsx
import { Comparator } from '@journ/pb/filter-builder'
import { where } from '@journ/pb/where'
import { createLiveList } from '@journ/pb-solid/create-live-list'
import { Status } from '@journ/pb-solid/status'
import { For, Show } from 'solid-js'

const Issues = (props: { status?: string }) => {
	const { state, setPage } = createLiveList(issues, () => ({
		filter: where(issues, [{ field: 'status', comparator: Comparator.Eq, value: props.status }]),
		sort: '-created',
		perPage: 20,
		skip: props.status === undefined,
	}))

	const ready = () => {
		const current = state()
		return current.status === Status.Ready ? current : undefined
	}

	return (
		<Show when={ready()}>
			{list => (
				<>
					<ul>
						<For each={list().items}>{issue => <li>{issue.title}</li>}</For>
					</ul>
					<button disabled={list().page >= list().totalPages} onClick={() => setPage(list().page + 1)}>
						Next
					</button>
				</>
			)}
		</Show>
	)
}
```

`issues` comes from `collection(live, 'issues', { map })` in `@journ/pb/live`, created at module level.

Each argument is a plain value or an accessor. Pass an accessor when the value depends on props or signals. A primitive opens a new list only when the collection, the filter, the sort, the page, the page size or the retry settings change. `insert` is read when the list opens.

`skip: true` opens nothing and reports `{ status: Status.Idle }`. `Status` from `@journ/pb-solid/status` is the `Status` of `@journ/pb` plus `Idle`.

## Presence

```tsx
import { createPresence } from '@journ/pb-solid/create-presence'
import { pageVisibility } from '@journ/pb-solid/page-visibility'

const visibility = pageVisibility()

const { state } = createPresence(members, () => ({
	filter: where(members, [{ field: 'room', comparator: Comparator.Eq, value: props.roomId }]),
	beat: () => markPresent(props.roomId),
	leave: () => markGone(props.roomId),
	visibility,
}))
```

The entity must have `seenAt: Date`. Presence beats at once and every `every` ms (default 10000) while the page is visible, leaves while it is hidden and when the page is left, and leaves when its owner is disposed. Members not seen within `staleAfter` ms (default 30000) are left out. `beat` and `leave` can change at any time without opening presence again. Writes are yours: the primitive only reads.

Presence opens again when `visibility` changes to a different object, so create it once, outside the accessor.

`pageVisibility()` follows `document.visibilityState` and `pagehide` in the browser. Without `visibility`, the page counts as always visible.

## Entries

| Entry                                      | Exports                             |
| ------------------------------------------ | ----------------------------------- |
| `@journ/pb-solid/create-live-list`         | `createLiveList`                    |
| `@journ/pb-solid/create-live-record`       | `createLiveRecord`                  |
| `@journ/pb-solid/create-presence`          | `createPresence`                    |
| `@journ/pb-solid/create-connection-status` | `createConnectionStatus`            |
| `@journ/pb-solid/page-visibility`          | `pageVisibility` (browser only)     |
| `@journ/pb-solid/status`                   | `Status`, types `Idle`, `Skippable` |
