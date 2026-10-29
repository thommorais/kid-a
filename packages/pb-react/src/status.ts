import { Status as LiveStatus } from '@journ/pb/live-list'

const Status: typeof LiveStatus & { readonly Idle: 'idle' } = {
	...LiveStatus,
	Idle: 'idle',
}

type Status = (typeof Status)[keyof typeof Status]

type Idle = { readonly status: typeof Status.Idle }

type Skippable<TState> = TState | Idle

const idle: Idle = { status: Status.Idle }

export { idle, Status }
export type { Idle, Skippable }
