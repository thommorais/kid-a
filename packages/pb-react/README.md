# @journ/pb-react

React hooks for `@journ/pb`. Each hook opens a live list, record or presence on mount, reopens it when its query changes, and disposes it on unmount. The state is read with `useSyncExternalStore`.

## Install

```sh
pnpm add @journ/pb-react @journ/pb pocketbase react
```

## Usage

```tsx
import { Comparator } from '@journ/pb/filter-builder'
import { where } from '@journ/pb/where'
import { Status } from '@journ/pb-react/status'
import { useLiveList } from '@journ/pb-react/use-live-list'

const Issues = ({ status }: { status?: string }) => {
	const { state, setPage } = useLiveList(issues, {
		filter: where(issues, [{ field: 'status', comparator: Comparator.Eq, value: status }]),
		sort: '-created',
		perPage: 20,
		skip: status === undefined,
	})

	if (state.status !== Status.Ready) return null

	return (
		<>
			<ul>
				{state.items.map(issue => (
					<li key={issue.id}>{issue.title}</li>
				))}
			</ul>
			<button disabled={state.page >= state.totalPages} onClick={() => setPage(state.page + 1)}>
				Next
			</button>
		</>
	)
}
```

`issues` comes from `collection(live, 'issues', { map })` in `@journ/pb/live`, created at module level.

The query can be rebuilt on every render. A hook opens a new list only when the collection, the filter, the sort, the page, the page size or the retry settings change. `insert` is read when the list opens.

`skip: true` opens nothing and reports `{ status: Status.Idle }`. `Status` from `@journ/pb-react/status` is the `Status` of `@journ/pb` plus `Idle`.

## Presence

```tsx
import { pageVisibility } from '@journ/pb-react/page-visibility'
import { usePresence } from '@journ/pb-react/use-presence'

const visibility = pageVisibility()

const { state } = usePresence(members, {
	filter: where(members, [{ field: 'room', comparator: Comparator.Eq, value: roomId }]),
	beat: () => markPresent(roomId),
	leave: () => markGone(roomId),
	visibility,
})
```

The entity must have `seenAt: Date`. Presence beats at once and every `every` ms (default 10000) while the page is visible, leaves while it is hidden and when the page is left, and leaves on unmount. Members not seen within `staleAfter` ms (default 30000) are left out. `beat` and `leave` can change on every render. Writes are yours: the hook only reads.

`pageVisibility()` follows `document.visibilityState` and `pagehide` in the browser. In React Native, pass your own `Visibility`, for example one built on `AppState`. Without `visibility`, the page counts as always visible.

## Entries

| Entry                                   | Exports                             |
| --------------------------------------- | ----------------------------------- |
| `@journ/pb-react/use-live-list`         | `useLiveList`                       |
| `@journ/pb-react/use-live-record`       | `useLiveRecord`                     |
| `@journ/pb-react/use-presence`          | `usePresence`                       |
| `@journ/pb-react/use-connection-status` | `useConnectionStatus`               |
| `@journ/pb-react/page-visibility`       | `pageVisibility` (browser only)     |
| `@journ/pb-react/status`                | `Status`, types `Idle`, `Skippable` |
