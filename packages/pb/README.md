# @journ/pb

Framework-free PocketBase helpers. A live list or record reads from PocketBase, maps each record to your shape, keeps it in sync over realtime and reports each visible change to a callback. Where the state lives is up to you: a zustand store, React state or a signal. No React, no DOM.

## Install

```sh
pnpm add @journ/pb pocketbase
```

## Client

`createClient` makes a PocketBase client whose default request key includes the query. Auto-cancellation then cancels only an identical request, not every read of the same path. A `requestKey`, `$autoCancel: false` or `$cancelKey` given by the caller still wins.

```ts
import { createClient } from '@journ/pb/create-client'
import type { TypedPocketBase } from './pocketbase-types'

const client = createClient<TypedPocketBase>({ baseUrl: API_URL })
```

The client keeps the auth session in `localStorage` under `authStorageKey`. Without it, the key is the PocketBase default, `pocketbase_auth`. Give each app its own key so two apps on the same origin do not share a session.

```ts
const client = createClient<TypedPocketBase>({ baseUrl: API_URL, authStorageKey: 'app_auth' })
```

## Setup

Create one live client per PocketBase client, then one collection for each collection you read. The record type comes from `map`, so no generics are needed.

```ts
import { collection, createLive } from '@journ/pb/live'

const live = createLive(client)

const issues = collection(live, 'issues', {
	map: (record: IssuesResponse) => ({ id: record.id, title: record.title }),
	expand: 'author',
})
```

`createLive` owns the realtime connection: `live.connection.status()` and `live.connection.onStatus(listener)` follow it. Its `retry` option sets the defaults for every list (3 retries from 1000 ms).

## A live list

```ts
import { Comparator } from '@journ/pb/filter-builder'
import { liveList, Status } from '@journ/pb/live-list'
import { where } from '@journ/pb/where'

const open = where(issues, [{ field: 'status', comparator: Comparator.Eq, value: 'open' }])

const list = liveList(issues, { filter: open, sort: '-created', perPage: 20 }, state => {
	useIssues.setState({ issues: state })
})

list.setPage(2)
list.dispose()
```

`onChange` is called at once with `{ status: Status.Loading }`, then on each visible change. A ready state has `items`, `page`, `perPage`, `totalItems` and `totalPages`. A failed state has a `message`.

The filter and sort are fixed for a list. To change them, dispose it and open a new one.

## A live record

```ts
import { liveRecord } from '@journ/pb/live-record'

const record = liveRecord(issues, id, state => {
	if (state.status === Status.Ready) console.log(state.item) // undefined when missing or deleted
})
```

## Presence

```ts
import { livePresence } from '@journ/pb/live-presence'

const presence = livePresence(members, { filter }, { beat: () => markPresent(), leave: () => markGone(), visibility }, state => ...)
```

The entity must have `seenAt: Date`. Presence beats at once and every `every` ms (default 10000) while `visibility` says the app is visible, leaves when it is hidden or left, and leaves on `dispose`. Members not seen within `staleAfter` ms (default 30000) are left out, and a tick that changes nothing is not reported. `visibility` is a `Visibility`: `visible()`, `onChange(listener)` and `onLeave(listener)`. Without it, the app counts as always visible. `@journ/pb-react/page-visibility` has one for the browser.

## Behaviour

- **Each list reads under its own request key.** A newer read cancels only the read of the same list that it replaces, and that cancelled read is ignored. A read cancelled with nothing to replace it, as after `client.cancelAllRequests()`, is read again.
- **Every event reads the current page again.** Only the server knows where a created row lands, and if an updated row still matches the filter and sort. A burst of events gives one read in flight and one after it.
- **Updates and deletes show at once**, before that read returns. A created row shows at once only when the query has `insert(items, entity)`, which returns the page with the row in place. The read that follows always wins.
- **Entities keep their identity.** A record whose `updated` value did not change keeps the entity from before, and a read that changes nothing is not reported. Give the collection a `version` reader when the field has another name, for example `version: record => record.updated_at`. A record without a version is mapped again, and keeps its entity when the new one is shallowly equal. Nested arrays and objects are new on each map, so such an entity is always replaced.
- **The subscription** is on `*` with the same filter and `expand` as the read. It stays open across pages. When it opens, and after each reconnect, the page is read again.
- **A failed read is retried** after the retry delay, then twice as long each time, up to the retry count. `retries: 0` turns it off.
- **A failed subscription is silent.** The data still loads but does not update live.

## Filters

`where(collection, clauses)` takes its fields from the record type. Only fields with string, number, boolean or `Date` values, or arrays of them, are accepted, and each value must have the type of its field. A clause with a value of `undefined`, `null`, `''` or `[]` is skipped, so optional filters can go straight in. `filterFor<TRecord>()` does the same without a collection.

| Comparator               | Expression                   |
| ------------------------ | ---------------------------- |
| `Comparator.Eq`          | `field = value`              |
| `Comparator.Neq`         | `field != value`             |
| `Comparator.Contains`    | `field ~ value`              |
| `Comparator.Gte`         | `field >= value`             |
| `Comparator.Lte`         | `field <= value`             |
| `Comparator.AnyOf`       | `(field = a \|\| field = b)` |
| `Comparator.ContainsAll` | `(field ~ a && field ~ b)`   |

## Entries

| Entry                      | Exports                                                      |
| -------------------------- | ------------------------------------------------------------ |
| `@journ/pb/create-client`  | `createClient`, `requestKeyOf`                               |
| `@journ/pb/live`           | `createLive`, `collection`                                   |
| `@journ/pb/live-list`      | `liveList`, `Status`, types `LiveListState`, `LiveListQuery` |
| `@journ/pb/live-presence`  | `livePresence`, `present`, types `Visibility`, `Present`     |
| `@journ/pb/live-record`    | `liveRecord`, `Status`, type `LiveRecordState`               |
| `@journ/pb/where`          | `where`                                                      |
| `@journ/pb/filter-builder` | `filterFor`, `Comparator`                                    |
| `@journ/pb/connection`     | `createConnection`, `ConnectionStatus`                       |
| `@journ/pb/client`         | `RecordAction`, `Topic`, `isRecordAction`, client types      |
