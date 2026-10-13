import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AudioPlayer, useAudioPlayer } from './audio-player'

const Probe = () => {
	const { state, actions } = useAudioPlayer()

	return (
		<>
			<output data-testid='progress'>{state.progress}</output>
			<button type='button' onClick={() => actions.seek(30)}>
				Seek
			</button>
		</>
	)
}

const player = () => {
	render(
		<AudioPlayer.Root src='/helena.m4a'>
			<AudioPlayer.Frame data-testid='root'>
				<AudioPlayer.Toggle>Play</AudioPlayer.Toggle>
				<AudioPlayer.CurrentTime data-testid='current' />
				<AudioPlayer.Duration data-testid='duration' />
				<Probe />
			</AudioPlayer.Frame>
		</AudioPlayer.Root>,
	)

	return document.querySelector('audio') as HTMLAudioElement
}

const set = (audio: HTMLAudioElement, key: 'duration' | 'currentTime', value: number) =>
	Object.defineProperty(audio, key, { value, configurable: true, writable: true })

beforeEach(() => {
	HTMLMediaElement.prototype.play = vi.fn(async () => undefined)
	HTMLMediaElement.prototype.pause = vi.fn()
})

describe('AudioPlayer', () => {
	it('loads the source into an audio element and starts paused', () => {
		const audio = player()

		expect(audio.getAttribute('src')).toBe('/helena.m4a')
		expect(screen.getByTestId('root').dataset.state).toBe('paused')
		expect(screen.getByRole('button', { name: 'Play' }).getAttribute('aria-pressed')).toBe('false')
	})

	it('plays and pauses from the toggle, following what the audio element reports', () => {
		const audio = player()
		const toggle = screen.getByRole('button', { name: 'Play' })

		fireEvent.click(toggle)
		expect(audio.play).toHaveBeenCalledTimes(1)
		expect(screen.getByTestId('root').dataset.state).toBe('paused')

		fireEvent.play(audio)
		expect(screen.getByTestId('root').dataset.state).toBe('playing')
		expect(toggle.getAttribute('aria-pressed')).toBe('true')

		fireEvent.click(toggle)
		expect(audio.pause).toHaveBeenCalledTimes(1)

		fireEvent.pause(audio)
		expect(screen.getByTestId('root').dataset.state).toBe('paused')
	})

	it('shows the duration, the current time and the progress between them', () => {
		const audio = player()

		expect(screen.getByTestId('duration').textContent).toBe('0:00')

		set(audio, 'duration', 102)
		fireEvent.loadedMetadata(audio)
		set(audio, 'currentTime', 51)
		fireEvent.timeUpdate(audio)

		expect(screen.getByTestId('duration').textContent).toBe('1:42')
		expect(screen.getByTestId('current').textContent).toBe('0:51')
		expect(screen.getByTestId('progress').textContent).toBe('0.5')
	})

	it('goes back to paused when the audio ends', () => {
		const audio = player()

		fireEvent.play(audio)
		fireEvent.ended(audio)

		expect(screen.getByTestId('root').dataset.state).toBe('paused')
	})

	it('seeks by moving the audio element', () => {
		const audio = player()
		set(audio, 'currentTime', 0)

		fireEvent.click(screen.getByRole('button', { name: 'Seek' }))

		expect(audio.currentTime).toBe(30)
	})

	it('takes its state and actions from any provider', () => {
		const toggle = vi.fn()
		render(
			<AudioPlayer.Provider
				state={{ status: 'playing', currentTime: 12, duration: 60, progress: 0.2 }}
				actions={{ play: vi.fn(), pause: vi.fn(), seek: vi.fn(), toggle }}
				meta={{ audio: { current: null } }}
			>
				<AudioPlayer.Toggle>Play</AudioPlayer.Toggle>
				<AudioPlayer.CurrentTime data-testid='current' />
			</AudioPlayer.Provider>,
		)

		fireEvent.click(screen.getByRole('button', { name: 'Play' }))

		expect(screen.getByRole('button', { name: 'Play' }).getAttribute('aria-pressed')).toBe('true')
		expect(screen.getByTestId('current').textContent).toBe('0:12')
		expect(toggle).toHaveBeenCalledTimes(1)
	})

	it('rejects a toggle outside a root', () => {
		const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

		expect(() => render(<AudioPlayer.Toggle />)).toThrow('AudioPlayer.Root')

		spy.mockRestore()
	})
})
