import { CurrentTime, Duration, Frame, Provider, Root, Toggle } from './audio-player-parts'

const AudioPlayer: {
	Provider: typeof Provider
	Root: typeof Root
	Frame: typeof Frame
	Toggle: typeof Toggle
	CurrentTime: typeof CurrentTime
	Duration: typeof Duration
} = { Provider, Root, Frame, Toggle, CurrentTime, Duration }

export { AudioPlayer }
export { useAudioPlayer } from './audio-player-parts'
export type { AudioPlayerContextValue, AudioPlayerStatus, RootProps as AudioPlayerProps } from './audio-player-parts'
