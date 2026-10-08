import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
	AudioRecorder,
	useAudioRecorder,
	type RecorderError,
	type RecorderPort,
	type Recording,
} from './audio-recorder'
import { fail, ok } from './lib/result'

const Probe = () => {
	const { state } = useAudioRecorder()

	return <output data-testid='levels'>{state.levels.join(',')}</output>
}

const fakeRecorder = (failure?: RecorderError) => {
	const blob = new Blob(['audio'])
	const session = { stop: vi.fn(async () => ok(blob)), cancel: vi.fn() }
	const level: { emit: (value: number) => void } = { emit: () => undefined }
	const port = vi.fn<RecorderPort>(async onLevel => {
		level.emit = onLevel
		return failure ? fail(failure) : ok(session)
	})

	return { blob, level, port, session }
}

const recorder = (
	port: RecorderPort,
	props: {
		onRecorded?: (recording: Recording) => void
		onError?: (error: RecorderError) => void
		maxLevels?: number
	} = {},
) =>
	render(
		<AudioRecorder.Root recorder={port} {...props}>
			<AudioRecorder.Frame data-testid='root'>
				<AudioRecorder.Toggle>Record</AudioRecorder.Toggle>
				<AudioRecorder.Timer data-testid='timer' />
				<AudioRecorder.Reset>Record again</AudioRecorder.Reset>
				<Probe />
			</AudioRecorder.Frame>
		</AudioRecorder.Root>,
	)

const press = async (name: string) => {
	await act(async () => {
		fireEvent.click(screen.getByRole('button', { name }))
	})
}

const state = () => screen.getByTestId('root').dataset.state

beforeEach(() => {
	vi.useFakeTimers()
})

afterEach(() => {
	vi.useRealTimers()
})

describe('AudioRecorder', () => {
	it('starts idle with nothing to reset', () => {
		recorder(fakeRecorder().port)

		expect(state()).toBe('idle')
		expect(screen.getByTestId('timer').textContent).toBe('0:00')
		expect(screen.getByRole('button', { name: 'Record' }).getAttribute('aria-pressed')).toBe('false')
		expect((screen.getByRole('button', { name: 'Record again' }) as HTMLButtonElement).disabled).toBe(true)
	})

	it('records from the toggle and counts the time', async () => {
		const { port } = fakeRecorder()
		recorder(port)

		await press('Record')

		expect(port).toHaveBeenCalledTimes(1)
		expect(state()).toBe('recording')
		expect(screen.getByRole('button', { name: 'Record' }).getAttribute('aria-pressed')).toBe('true')

		act(() => {
			vi.advanceTimersByTime(38_000)
		})

		expect(screen.getByTestId('timer').textContent).toBe('0:38')
		expect(screen.getByTestId('timer').getAttribute('role')).toBe('timer')
	})

	it('stops from the toggle and hands over the recording with its duration', async () => {
		const { blob, port, session } = fakeRecorder()
		const onRecorded = vi.fn()
		recorder(port, { onRecorded })

		await press('Record')
		act(() => {
			vi.advanceTimersByTime(2000)
		})
		await press('Record')

		expect(session.stop).toHaveBeenCalledTimes(1)
		expect(state()).toBe('recorded')
		expect(onRecorded).toHaveBeenCalledWith({ blob, duration: 2 })

		act(() => {
			vi.advanceTimersByTime(5000)
		})

		expect(screen.getByTestId('timer').textContent).toBe('0:02')
	})

	it('resets a finished recording so it can be made again', async () => {
		const { level, port } = fakeRecorder()
		recorder(port)

		await press('Record')
		act(() => {
			level.emit(0.4)
			vi.advanceTimersByTime(2000)
		})
		await press('Record')
		await press('Record again')

		expect(state()).toBe('idle')
		expect(screen.getByTestId('timer').textContent).toBe('0:00')
		expect(screen.getByTestId('levels').textContent).toBe('')
	})

	it('keeps the newest input levels up to the limit', async () => {
		const { level, port } = fakeRecorder()
		recorder(port, { maxLevels: 2 })

		await press('Record')
		act(() => {
			level.emit(0.3)
			level.emit(0.8)
			level.emit(0.5)
		})

		expect(screen.getByTestId('levels').textContent).toBe('0.8,0.5')
	})

	it('reports a refused microphone instead of recording', async () => {
		const onError = vi.fn()
		recorder(fakeRecorder('denied').port, { onError })

		await press('Record')

		expect(state()).toBe('failed')
		expect(screen.getByTestId('root').dataset.error).toBe('denied')
		expect(onError).toHaveBeenCalledWith('denied')
	})

	it('releases the microphone when removed while recording', async () => {
		const { port, session } = fakeRecorder()
		const { unmount } = recorder(port)

		await press('Record')
		unmount()

		expect(session.cancel).toHaveBeenCalledTimes(1)
	})

	it('takes its state and actions from any provider', async () => {
		const toggle = vi.fn(async () => undefined)
		render(
			<AudioRecorder.Provider
				state={{ status: 'recording', elapsed: 38, levels: [0.2], error: null }}
				actions={{ start: vi.fn(), stop: vi.fn(), reset: vi.fn(), toggle }}
			>
				<AudioRecorder.Toggle>Record</AudioRecorder.Toggle>
				<AudioRecorder.Timer data-testid='timer' />
			</AudioRecorder.Provider>,
		)

		await press('Record')

		expect(screen.getByTestId('timer').textContent).toBe('0:38')
		expect(toggle).toHaveBeenCalledTimes(1)
	})

	it('rejects a toggle outside a root', () => {
		const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

		expect(() => render(<AudioRecorder.Toggle />)).toThrow('AudioRecorder.Root')

		spy.mockRestore()
	})
})
