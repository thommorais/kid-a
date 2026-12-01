import { ConnectionStatus } from '@journ/pb/connection'
import type { Live } from '@journ/pb/live'
import { createRoot, createSignal, flush } from 'solid-js'
import { describe, expect, it } from 'vitest'
import { createConnectionStatus } from './create-connection-status'

const fakeLive = (initial: ConnectionStatus = ConnectionStatus.Connecting) => {
	let current = initial
	const listeners = new Set<(status: ConnectionStatus) => void>()

	const live = {
		connection: {
			status: () => current,
			onStatus: (listener: (status: ConnectionStatus) => void) => {
				listeners.add(listener)
				return () => listeners.delete(listener)
			},
		},
	} as unknown as Live

	return {
		live,
		listeners,
		become: (next: ConnectionStatus) => {
			current = next
			for (const listener of listeners) listener(next)
		},
	}
}

describe('createConnectionStatus', () => {
	it('reports the status as it changes', () => {
		const { live, become } = fakeLive()
		const { status, dispose } = createRoot(dispose => ({ status: createConnectionStatus(live), dispose }))
		flush()

		expect(status()).toBe(ConnectionStatus.Connecting)

		become(ConnectionStatus.Connected)
		flush()
		expect(status()).toBe(ConnectionStatus.Connected)

		become(ConnectionStatus.Disconnected)
		flush()
		expect(status()).toBe(ConnectionStatus.Disconnected)
		dispose()
	})

	it('follows a new live source and stops listening to the old one', () => {
		const first = fakeLive(ConnectionStatus.Connected)
		const second = fakeLive(ConnectionStatus.Disconnected)
		const { status, change, dispose } = createRoot(dispose => {
			const [live, change] = createSignal(first.live)
			return { status: createConnectionStatus(live), change, dispose }
		})
		flush()

		change(second.live)
		flush()
		expect(status()).toBe(ConnectionStatus.Disconnected)
		expect(first.listeners.size).toBe(0)

		dispose()
		expect(second.listeners.size).toBe(0)
	})
})
