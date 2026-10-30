import { ConnectionStatus } from '@journ/pb/connection'
import type { Live } from '@journ/pb/live'
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useConnectionStatus } from './use-connection-status'

const fakeLive = () => {
	let current: ConnectionStatus = ConnectionStatus.Connecting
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
		become: (next: ConnectionStatus) => {
			current = next
			for (const listener of listeners) listener(next)
		},
	}
}

describe('useConnectionStatus', () => {
	it('reports the status as it changes', () => {
		const { live, become } = fakeLive()
		const { result } = renderHook(() => useConnectionStatus(live))

		expect(result.current).toBe(ConnectionStatus.Connecting)

		act(() => become(ConnectionStatus.Connected))
		expect(result.current).toBe(ConnectionStatus.Connected)

		act(() => become(ConnectionStatus.Disconnected))
		expect(result.current).toBe(ConnectionStatus.Disconnected)
	})
})
