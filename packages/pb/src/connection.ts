import { type Realtime, Topic } from './client'

const ConnectionStatus = {
	Connecting: 'connecting',
	Connected: 'connected',
	Disconnected: 'disconnected',
} as const

type ConnectionStatus = (typeof ConnectionStatus)[keyof typeof ConnectionStatus]

type Reconnects = {
	readonly onReconnect: (listener: () => void) => () => void
}

type StatusWatch = {
	readonly status: () => ConnectionStatus
	readonly onStatus: (listener: (status: ConnectionStatus) => void) => () => void
}

type Connection = Reconnects &
	StatusWatch & {
		readonly onConnect: (listener: () => void) => () => void
	}

const noop = () => {}

const watch =
	<TListener>(listeners: Set<TListener>) =>
	(listener: TListener) => {
		listeners.add(listener)

		return () => {
			listeners.delete(listener)
		}
	}

const createConnection = (realtime: Realtime): Connection => {
	const connects = new Set<() => void>()
	const reconnects = new Set<() => void>()
	const statuses = new Set<(status: ConnectionStatus) => void>()
	let connected = false
	let current: ConnectionStatus = ConnectionStatus.Connecting

	const become = (next: ConnectionStatus) => {
		if (next === current) return

		current = next
		for (const listener of statuses) listener(next)
	}

	const earlier = realtime.onDisconnect
	realtime.onDisconnect = subscriptions => {
		earlier?.(subscriptions)
		become(ConnectionStatus.Disconnected)
	}

	void realtime
		.subscribe(Topic.Connect, () => {
			become(ConnectionStatus.Connected)

			for (const listener of connects) listener()

			if (!connected) {
				connected = true
				return
			}

			for (const listener of reconnects) listener()
		})
		.catch(noop)

	return {
		onConnect: watch(connects),
		onReconnect: watch(reconnects),
		status: () => current,
		onStatus: watch(statuses),
	}
}

export { ConnectionStatus, createConnection }
export type { Connection, Reconnects, StatusWatch }
