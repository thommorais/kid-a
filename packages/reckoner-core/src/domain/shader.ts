type Appearance = 'light' | 'dark'

type Uniform = number | readonly [number, number]

type Uniforms = Readonly<Record<string, Uniform>>

type Primitive = 'points' | 'triangles' | 'triangle-strip' | 'line-strip'

type DrawCall = {
	readonly primitive: Primitive
	readonly vertices: number
	readonly instances?: number
}

// Follow and hold report device pixels. Drag reports displacement in canvas widths and heights.
type PointerMode = 'follow' | 'hold' | 'drag'

type Playback = {
	readonly pointer?: PointerMode
	readonly animated?: boolean
	readonly frameRate?: number
}

type Surface = {
	readonly blend?: boolean
	readonly antialias?: boolean
	readonly maxPixelRatio?: number
}

type Shader = Playback &
	Surface & {
		readonly wgsl: WgslShader
		readonly vertex: string
		readonly fragment: string
	}

type WgslShader = Playback &
	Surface & {
		readonly code: string
		readonly layout: readonly string[]
	}

const SHADER_DEFAULTS: Required<Omit<Playback & Surface, 'pointer'>> = {
	blend: false,
	antialias: false,
	maxPixelRatio: 2,
	frameRate: 15,
	animated: true,
}

const fullscreenTriangle: DrawCall = { primitive: 'triangles', vertices: 3 }

export { fullscreenTriangle, SHADER_DEFAULTS }

export type { Appearance, DrawCall, Playback, PointerMode, Primitive, Shader, Surface, Uniform, Uniforms, WgslShader }
