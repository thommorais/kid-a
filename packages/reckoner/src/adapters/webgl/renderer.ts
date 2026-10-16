import type { Point } from '../../domain/pointer'
import {
	type DrawCall,
	type Primitive,
	SHADER_DEFAULTS,
	type Shader,
	type Uniform,
	type Uniforms,
} from '../../domain/shader'
import type { SceneRenderer } from '../../ports'
import { createProgram } from './program'

const primitiveOf = (gl: WebGL2RenderingContext, primitive: Primitive): number => {
	const modes: Readonly<Record<Primitive, number>> = {
		points: gl.POINTS,
		triangles: gl.TRIANGLES,
		'triangle-strip': gl.TRIANGLE_STRIP,
		'line-strip': gl.LINE_STRIP,
	}
	return modes[primitive]
}

const setUniform = (gl: WebGL2RenderingContext, location: WebGLUniformLocation | null, value: Uniform): void =>
	typeof value === 'number' ? gl.uniform1f(location, value) : gl.uniform2f(location, value[0], value[1])

const createRenderer = (
	canvas: HTMLCanvasElement,
	shader: Shader,
	uniforms: Uniforms,
	call: DrawCall,
): SceneRenderer | null => {
	const { blend, antialias, maxPixelRatio } = { ...SHADER_DEFAULTS, ...shader }
	const gl = canvas.getContext('webgl2', {
		alpha: true,
		antialias,
		depth: false,
		stencil: false,
		powerPreference: 'low-power',
		premultipliedAlpha: true,
	})
	if (!gl) return null

	const compiled = createProgram(gl, shader.vertex, shader.fragment)
	if (!compiled) return null

	if (blend) {
		gl.enable(gl.BLEND)
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
	}

	const locations = new Map<string, WebGLUniformLocation | null>()
	const locate = (name: string): WebGLUniformLocation | null => {
		if (!locations.has(name)) locations.set(name, gl.getUniformLocation(compiled.program, name))
		return locations.get(name) ?? null
	}
	for (const [name, value] of Object.entries(uniforms)) setUniform(gl, locate(name), value)
	let currentUniforms = uniforms
	let currentCall = call

	const resolution = locate('resolution')
	const time = locate('time')
	const pointerAt = locate('pointer')
	let primitive = primitiveOf(gl, call.primitive)
	const update = (nextUniforms: Uniforms, nextCall: DrawCall): void => {
		for (const [name, value] of Object.entries(nextUniforms)) {
			const previous = currentUniforms[name]
			const same =
				Object.is(previous, value) ||
				(typeof previous !== 'number' &&
					typeof value !== 'number' &&
					previous?.[0] === value[0] &&
					previous?.[1] === value[1])
			if (!same) setUniform(gl, locate(name), value)
		}
		currentUniforms = nextUniforms
		currentCall = nextCall
		primitive = primitiveOf(gl, nextCall.primitive)
	}

	let width = 0
	let height = 0

	const fit = (): void => {
		const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio)
		const nextWidth = Math.max(1, Math.round(canvas.clientWidth * ratio))
		const nextHeight = Math.max(1, Math.round(canvas.clientHeight * ratio))
		if (nextWidth === width && nextHeight === height) return
		width = nextWidth
		height = nextHeight
		canvas.width = width
		canvas.height = height
		gl.viewport(0, 0, width, height)
		gl.uniform2f(resolution, width, height)
	}

	const draw = (seconds: number, pointer: Point | null): void => {
		fit()
		gl.uniform1f(time, seconds)
		if (pointer) gl.uniform2f(pointerAt, pointer.x, pointer.y)
		if (blend) {
			gl.clearColor(0, 0, 0, 0)
			gl.clear(gl.COLOR_BUFFER_BIT)
		}
		if (currentCall.instances === undefined) gl.drawArrays(primitive, 0, currentCall.vertices)
		else gl.drawArraysInstanced(primitive, 0, currentCall.vertices, currentCall.instances)
	}

	return { draw, update, dispose: compiled.dispose }
}

export { createRenderer }
