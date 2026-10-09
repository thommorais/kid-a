'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useRef, useState, type JSX, type ReactNode, type RefObject } from 'react'
import { formatClock } from './lib/format-clock'
import { ratioOf } from './lib/ratio'
import type { Styled } from './styled'

type AudioPlayerStatus = 'playing' | 'paused'

type AudioPlayerContextValue = {
	state: { status: AudioPlayerStatus; currentTime: number; duration: number; progress: number }
	actions: { play: () => void; pause: () => void; toggle: () => void; seek: (seconds: number) => void }
	meta: { audio: RefObject<HTMLAudioElement | null> }
}

type Playback = { status: AudioPlayerStatus; currentTime: number; duration: number }

const [AudioPlayerContext, useAudioPlayerContext] = createRequiredContext<AudioPlayerContextValue>(
	'AudioPlayer.Provider or AudioPlayer.Root',
)
const useAudioPlayer: () => AudioPlayerContextValue = useAudioPlayerContext

const known = (seconds: number): number => (Number.isFinite(seconds) && seconds > 0 ? seconds : 0)

type ProviderProps = AudioPlayerContextValue & { children?: ReactNode }

const Provider = ({ state, actions, meta, children }: ProviderProps): JSX.Element => (
	<AudioPlayerContext value={{ state, actions, meta }}>{children}</AudioPlayerContext>
)

type RootProps = {
	src: string
	preload?: 'none' | 'metadata' | 'auto'
	children?: ReactNode
}

const Root = ({ src, preload = 'metadata', children }: RootProps): JSX.Element => {
	const audio = useRef<HTMLAudioElement>(null)
	const [playback, setPlayback] = useState<Playback>({ status: 'paused', currentTime: 0, duration: 0 })

	const play = () => {
		void audio.current?.play().catch(() => undefined)
	}

	const pause = () => audio.current?.pause()

	const seek = (seconds: number) => {
		const element = audio.current
		if (!element) return

		element.currentTime = Math.min(Math.max(0, seconds), known(element.duration) || Number.POSITIVE_INFINITY)
	}

	const read = (element: HTMLAudioElement) =>
		setPlayback(current => ({
			...current,
			currentTime: known(element.currentTime),
			duration: known(element.duration),
		}))

	const setStatus = (status: AudioPlayerStatus) => setPlayback(current => ({ ...current, status }))

	return (
		<Provider
			state={{ ...playback, progress: ratioOf(playback.currentTime, playback.duration) }}
			actions={{ play, pause, seek, toggle: playback.status === 'playing' ? pause : play }}
			meta={{ audio }}
		>
			<audio
				ref={audio}
				src={src}
				preload={preload}
				hidden
				onPlay={() => setStatus('playing')}
				onPause={() => setStatus('paused')}
				onEnded={() => setStatus('paused')}
				onTimeUpdate={event => read(event.currentTarget)}
				onLoadedMetadata={event => read(event.currentTarget)}
				onDurationChange={event => read(event.currentTarget)}
			/>
			{children}
		</Provider>
	)
}

const Frame: Styled<'div'> = props => (
	<div data-slot='audio-player' data-state={useAudioPlayer().state.status} {...props} />
)

const Toggle: Styled<'button'> = ({ onClick, ...props }) => {
	const { state, actions } = useAudioPlayer()

	return (
		<button
			data-slot='audio-player-toggle'
			data-state={state.status}
			type='button'
			aria-pressed={state.status === 'playing'}
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) actions.toggle()
			}}
		/>
	)
}

const CurrentTime: Styled<'span'> = props => (
	<span data-slot='audio-player-current-time' {...props}>
		{formatClock(useAudioPlayer().state.currentTime)}
	</span>
)

const Duration: Styled<'span'> = props => (
	<span data-slot='audio-player-duration' {...props}>
		{formatClock(useAudioPlayer().state.duration)}
	</span>
)

export { CurrentTime, Duration, Frame, Provider, Root, Toggle, useAudioPlayer }
export type { AudioPlayerContextValue, AudioPlayerStatus, RootProps }
