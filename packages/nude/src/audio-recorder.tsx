import { Frame, Provider, Reset, Root, Timer, Toggle } from './audio-recorder-parts'

const AudioRecorder: {
	Provider: typeof Provider
	Root: typeof Root
	Frame: typeof Frame
	Toggle: typeof Toggle
	Timer: typeof Timer
	Reset: typeof Reset
} = { Provider, Root, Frame, Toggle, Timer, Reset }

export { AudioRecorder }
export { useAudioRecorder } from './audio-recorder-parts'
export type {
	AudioRecorderContextValue,
	AudioRecorderStatus,
	Recording,
	RootProps as AudioRecorderProps,
} from './audio-recorder-parts'
export type { RecorderError, RecorderPort, RecorderSession } from './lib/browser-recorder'
