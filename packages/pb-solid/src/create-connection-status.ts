import type { ConnectionStatus } from '@journ/pb/connection'
import type { Live } from '@journ/pb/live'
import { createEffect, createMemo, createSignal, type Accessor } from 'solid-js'
import { read, type Source } from './subscription'

function createConnectionStatus(live: Source<Live>): Accessor<ConnectionStatus> {
	const connection = createMemo(() => read(live).connection)
	const [status, setStatus] = createSignal(() => connection().status())
	createEffect(connection, source => {
		const stop = source.onStatus(setStatus)
		// The status can change between the first read and the subscription.
		setStatus(source.status())
		return stop
	})
	return status
}

export { createConnectionStatus }
