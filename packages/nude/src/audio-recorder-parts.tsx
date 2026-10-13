'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react'
import { browserRecorder, type RecorderError, type RecorderPort, type RecorderSession } from './lib/browser-recorder'
import { formatClock } from './lib/format-clock'
import type { Styled } from './styled'

type AudioRecorderStatus = 'idle' | 'requesting' | 'recording' | 'recorded' | 'failed'
type Recording = { blob: Blob; duration: number }

type Capture = {
	status: AudioRecorderStatus
	startedAt: number
	elapsed: number
	levels: readonly number[]
	error: RecorderError | null
}

type AudioRecorderContextValue = {
	state: Omit<Capture, 'startedAt'>
	actions: { start: () => Promise<void>; stop: () => Promise<void>; toggle: () => Promise<void>; reset: () => void }
}

const TICK = 250

const idle: Capture = { status: 'idle', startedAt: 0, elapsed: 0, levels: [], error: null }

const secondsSince = (startedAt: number): number => (Date.now() - startedAt) / 1000

const [AudioRecorderContext, useAudioRecorderContext] = createRequiredContext<AudioRecorderContextValue>(
	'AudioRecorder.Provider or AudioRecorder.Root',
)
const useAudioRecorder: () => AudioRecorderContextValue = useAudioRecorderContext

type ProviderProps = AudioRecorderContextValue & { children?: ReactNode }

const Provider = ({ state, actions, children }: ProviderProps): JSX.Element => (
	<AudioRecorderContext value={{ state, actions }}>{children}</AudioRecorderContext>
)

type RootProps = {
	recorder?: RecorderPort
	maxLevels?: number
	onRecorded?: (recording: Recording) => void
	onError?: (error: RecorderError) => void
	children?: ReactNode
}

const Root = ({
	recorder = browserRecorder,
	maxLevels = 64,
	onRecorded,
	onError,
	children,
}: RootProps): JSX.Element => {
	const [capture, setCapture] = useState<Capture>(idle)
	const session = useRef<RecorderSession | null>(null)
	const mounted = useRef(true)

	useEffect(() => {
		mounted.current = true

		return () => {
			mounted.current = false
			session.current?.cancel()
		}
	}, [])

	useEffect(() => {
		if (capture.status !== 'recording') return undefined

		const interval = setInterval(
			() => setCapture(current => ({ ...current, elapsed: secondsSince(current.startedAt) })),
			TICK,
		)

		return () => clearInterval(interval)
	}, [capture.status])

	const failWith = (error: RecorderError) => {
		setCapture({ ...idle, status: 'failed', error })
		onError?.(error)
	}

	const start = async () => {
		if (capture.status === 'requesting' || capture.status === 'recording') return

		setCapture({ ...idle, status: 'requesting' })
		const result = await recorder(level =>
			setCapture(current =>
				current.status === 'recording' ? { ...current, levels: [...current.levels, level].slice(-maxLevels) } : current,
			),
		)

		if (!result.ok) return failWith(result.error)
		if (!mounted.current) return result.value.cancel()

		session.current = result.value
		setCapture({ ...idle, status: 'recording', startedAt: Date.now() })
	}

	const stop = async () => {
		const active = session.current
		if (!active || capture.status !== 'recording') return

		session.current = null
		const duration = secondsSince(capture.startedAt)
		const result = await active.stop()

		if (!result.ok) return failWith(result.error)

		setCapture(current => ({ ...current, status: 'recorded', elapsed: duration }))
		onRecorded?.({ blob: result.value, duration })
	}

	const reset = () => {
		session.current?.cancel()
		session.current = null
		setCapture(idle)
	}

	const { startedAt: _startedAt, ...state } = capture

	return (
		<Provider state={state} actions={{ start, stop, reset, toggle: capture.status === 'recording' ? stop : start }}>
			{children}
		</Provider>
	)
}

const Frame: Styled<'div'> = props => {
	const { state } = useAudioRecorder()

	return <div data-slot='audio-recorder' data-state={state.status} data-error={state.error ?? undefined} {...props} />
}

const Toggle: Styled<'button'> = ({ onClick, ...props }) => {
	const { state, actions } = useAudioRecorder()

	return (
		<button
			data-slot='audio-recorder-toggle'
			data-state={state.status}
			type='button'
			aria-pressed={state.status === 'recording'}
			disabled={state.status === 'requesting'}
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) void actions.toggle()
			}}
		/>
	)
}

const Timer: Styled<'span'> = props => (
	<span data-slot='audio-recorder-timer' role='timer' {...props}>
		{formatClock(useAudioRecorder().state.elapsed)}
	</span>
)

const Reset: Styled<'button'> = ({ onClick, ...props }) => {
	const { state, actions } = useAudioRecorder()

	return (
		<button
			data-slot='audio-recorder-reset'
			type='button'
			disabled={state.status !== 'recorded' && state.status !== 'failed'}
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) actions.reset()
			}}
		/>
	)
}

export { Frame, Provider, Reset, Root, Timer, Toggle, useAudioRecorder }
export type { AudioRecorderContextValue, AudioRecorderStatus, Recording, RootProps }
