import type { Point } from './domain/pointer'
import type { ArtTransition } from './domain/art'
import type { DrawCall, PointerMode, Uniforms } from './domain/shader'

type Unsubscribe = () => void

type Renderer = {
	readonly draw: (time: number, pointer: Point | null) => void
	readonly dispose: () => void
}

type Scene = { readonly uniforms: Uniforms; readonly call: DrawCall }
type SceneSource = {
	readonly transition?: ArtTransition
	readonly getScene: () => Scene
	readonly subscribe: (listener: () => void) => Unsubscribe
}
type SceneRenderer = Renderer & {
	readonly update: (uniforms: Uniforms, call: DrawCall) => void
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
	readonly openPointer: (wake: () => void, mode: PointerMode) => PointerSource
	readonly watchResize: (listener: () => void) => Unsubscribe
	readonly watchVisibility: (listener: (visible: boolean) => void) => Unsubscribe
	readonly watchChanges?: (listener: () => void) => Unsubscribe
}

export type { Environment, FrameLoop, PointerSource, Renderer, Scene, SceneRenderer, SceneSource, Unsubscribe }
