import type { ConnectionStatus } from '@journ/pb/connection'
import type { Live } from '@journ/pb/live'
import { useSyncExternalStore } from 'react'

const useConnectionStatus = ({ connection }: Live): ConnectionStatus =>
	useSyncExternalStore(connection.onStatus, connection.status, connection.status)

export { useConnectionStatus }
