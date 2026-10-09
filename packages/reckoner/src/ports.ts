import type { Point } from './domain/pointer'

type Unsubscribe = () => void

type Renderer = {
	readonly draw: (time: number, pointer: Point | null) => void
	readonly dispose: () => void
}

type PointerSource = {
	readonly read: (seconds: number) => Point
	readonly active: () => boolean
	readonly dispose: () => void
}

type FrameLoop = {
	readonly request: (callback: (now: number) => void) => number
	readonly cancel: (handle: number) => void
}

type Environment = {
	readonly renderer: Renderer
	readonly frames: FrameLoop
	readonly now: () => number
	readonly reducedMotion: () => boolean
	readonly openPointer: (wake: () => void, hold: boolean) => PointerSource
	readonly watchResize: (listener: () => void) => Unsubscribe
	readonly watchVisibility: (listener: (visible: boolean) => void) => Unsubscribe
}

export type { Environment, FrameLoop, PointerSource, Renderer, Unsubscribe }
