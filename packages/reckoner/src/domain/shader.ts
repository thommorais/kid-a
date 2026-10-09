type Appearance = 'light' | 'dark'

type Uniform = number | readonly [number, number]

type Uniforms = Readonly<Record<string, Uniform>>

type Primitive = 'points' | 'triangles' | 'triangle-strip' | 'line-strip'

type DrawCall = {
	readonly primitive: Primitive
	readonly vertices: number
	readonly instances?: number
}

type PointerMode = 'follow' | 'hold'

type Shader = {
	readonly vertex: string
	readonly fragment: string
	readonly blend?: boolean
	readonly antialias?: boolean
	readonly maxPixelRatio?: number
	readonly frameRate?: number
	readonly pointer?: PointerMode
	readonly animated?: boolean
}

type ShaderSettings = Required<Shader>

const SHADER_DEFAULTS: Omit<ShaderSettings, 'vertex' | 'fragment' | 'pointer'> = {
	blend: false,
	antialias: false,
	maxPixelRatio: 2,
	frameRate: 15,
	animated: true,
}

const fullscreenTriangle: DrawCall = { primitive: 'triangles', vertices: 3 }

export { fullscreenTriangle, SHADER_DEFAULTS }

export type { Appearance, DrawCall, PointerMode, Primitive, Shader, ShaderSettings, Uniform, Uniforms }
