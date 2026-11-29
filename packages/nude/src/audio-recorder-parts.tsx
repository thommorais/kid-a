'use client'

import { useCallbackRef } from '@journ/lift/use-callback-ref'
import { createRequiredContext } from '@journ/lift/required-context'
import { useCallback, useEffect, useRef, useState, type JSX, type ReactNode } from 'react'
import { browserRecorder, type RecorderError, type RecorderPort, type RecorderSession } from './lib/browser-recorder'
import { fail, type Result } from './lib/result'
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

type RecordingRequest = {
	controller: AbortController
	session?: RecorderSession
	startedAt: number
	duration?: number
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
	const active = useRef<RecordingRequest | null>(null)
	const reportRecording = useCallbackRef(onRecorded)
	const reportError = useCallbackRef(onError)

	const cancel = useCallback(() => {
		const request = active.current
		active.current = null
		request?.controller.abort()
		request?.session?.cancel()
	}, [])

	useEffect(() => cancel, [cancel])

	useEffect(() => {
		if (capture.status !== 'recording') return undefined

		const interval = setInterval(
			() => setCapture(current => ({ ...current, elapsed: secondsSince(current.startedAt) })),
			TICK,
		)

		return () => clearInterval(interval)
	}, [capture.status])

	const finish = (request: RecordingRequest, result: Result<Blob, RecorderError>) => {
		if (active.current !== request) return
		active.current = null
		if (!result.ok) {
			setCapture({ ...idle, status: 'failed', error: result.error })
			reportError(result.error)
			return
		}
		const duration = request.duration ?? secondsSince(request.startedAt)
		setCapture(current => ({ ...current, status: 'recorded', elapsed: duration }))
		reportRecording({ blob: result.value, duration })
	}

	const start = async () => {
		if (active.current) return
		const request: RecordingRequest = { controller: new AbortController(), startedAt: 0 }
		active.current = request
		setCapture({ ...idle, status: 'requesting' })
		const result = await recorder(level => {
			if (active.current !== request) return
			setCapture(current =>
				current.status === 'recording' ? { ...current, levels: [...current.levels, level].slice(-maxLevels) } : current,
			)
		}, request.controller.signal).catch(() => fail('failed' as const))

		if (!result.ok) return finish(request, result)
		if (active.current !== request) return result.value.cancel()

		request.session = result.value
		request.startedAt = Date.now()
		setCapture({ ...idle, status: 'recording', startedAt: request.startedAt })
		void result.value.finished?.then(
			result => finish(request, result),
			() => finish(request, fail('failed')),
		)
	}

	const stop = async () => {
		const request = active.current
		if (!request?.session || request.duration !== undefined) return
		request.duration = secondsSince(request.startedAt)
		const result = await request.session.stop().catch(() => fail('failed' as const))
		finish(request, result)
	}

	const reset = () => {
		cancel()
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
