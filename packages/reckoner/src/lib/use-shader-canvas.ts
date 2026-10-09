import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import { type RefObject, useEffect, useRef } from 'react'
import { trackPointer } from './pointer-tracker'
import { createProgram } from './webgl'

// The motion is slow, so a lower frame rate looks the same and costs less.
const IDLE_FRAME_MS = 1000 / 15

const MAX_PIXEL_RATIO = 2

type Uniform = number | readonly [number, number]

type Uniforms = Readonly<Record<string, Uniform>>

type Shader = {
	readonly vertex: string
	readonly fragment: string
	readonly blend?: boolean
	/** Adds a `pointer` uniform: the smoothed pointer in device pixels from the canvas top left. */
	readonly pointer?: boolean
	/** Keeps the pointer where it last was over the canvas instead of releasing it when it leaves. */
	readonly holdPointer?: boolean
	/** Set to false when the picture only changes with the pointer; it then draws only while the pointer is active. */
	readonly animated?: boolean
	readonly draw: (gl: WebGL2RenderingContext, uniforms: Uniforms) => void
}

const setUniform = (gl: WebGL2RenderingContext, program: WebGLProgram, name: string, value: Uniform): void => {
	const location = gl.getUniformLocation(program, name)
	if (typeof value === 'number') gl.uniform1f(location, value)
	else gl.uniform2f(location, value[0], value[1])
}

/**
 * Draws `shader` into the returned canvas ref. The program gets `resolution` (device pixels)
 * and `time` (seconds) on top of `uniforms`, which are set once per change. It pauses
 * offscreen and draws one still frame when the user prefers reduced motion. A shader that
 * asks for `pointer` redraws at the display rate while the pointer is over the canvas.
 */
const useShaderCanvas = (shader: Shader, uniforms: Uniforms): RefObject<HTMLCanvasElement | null> => {
	const ref = useRef<HTMLCanvasElement>(null)
	const key = JSON.stringify(uniforms)

	useEffect(() => {
		const canvas = ref.current
		const gl = canvas?.getContext('webgl2', {
			alpha: true,
			antialias: false,
			depth: false,
			stencil: false,
			powerPreference: 'low-power',
			premultipliedAlpha: true,
		})
		if (!canvas || !gl) return

		const compiled = createProgram(gl, shader.vertex, shader.fragment)
		if (!compiled) return

		if (shader.blend) {
			gl.enable(gl.BLEND)
			gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
		}

		for (const [name, value] of Object.entries(uniforms)) setUniform(gl, compiled.program, name, value)
		const resolution = gl.getUniformLocation(compiled.program, 'resolution')
		const timeLocation = gl.getUniformLocation(compiled.program, 'time')
		const pointerLocation = gl.getUniformLocation(compiled.program, 'pointer')
		const animated = shader.animated ?? true

		let sized = { width: 0, height: 0 }
		let lastDraw = 0
		const draw = (now = 0): void => {
			const scale = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
			const width = Math.max(1, Math.round(canvas.clientWidth * scale))
			const height = Math.max(1, Math.round(canvas.clientHeight * scale))
			if (width !== sized.width || height !== sized.height) {
				sized = { width, height }
				canvas.width = width
				canvas.height = height
				gl.viewport(0, 0, width, height)
				gl.uniform2f(resolution, width, height)
			}
			if (animated) gl.uniform1f(timeLocation, now / 1000)
			if (pointer) {
				const { x, y } = pointer.read((now - lastDraw) / 1000)
				gl.uniform2f(pointerLocation, x, y)
			}
			lastDraw = now
			if (shader.blend) {
				gl.clearColor(0, 0, 0, 0)
				gl.clear(gl.COLOR_BUFFER_BIT)
			}
			shader.draw(gl, uniforms)
		}

		let frame = 0
		let lastTick = -Infinity
		const tick = (now: number): void => {
			const interactive = pointer?.active() ?? false
			if (!animated && !interactive) {
				frame = 0
				return
			}
			frame = requestAnimationFrame(tick)
			if (!interactive && now - lastTick < IDLE_FRAME_MS) return
			lastTick = now
			draw(now)
		}
		const start = (): void => {
			if (frame === 0 && !prefersReducedMotion()) frame = requestAnimationFrame(tick)
		}
		const stop = (): void => {
			cancelAnimationFrame(frame)
			frame = 0
		}

		const pointer = shader.pointer ? trackPointer(canvas, start, shader.holdPointer) : null

		draw()
		const resizeObserver = new ResizeObserver(() => draw(performance.now()))
		resizeObserver.observe(canvas)
		const visibilityObserver = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : stop()))
		visibilityObserver.observe(canvas)

		return () => {
			stop()
			pointer?.dispose()
			resizeObserver.disconnect()
			visibilityObserver.disconnect()
			compiled.dispose()
		}
	}, [shader, key])

	return ref
}

export { useShaderCanvas }

export type { Shader, Uniforms }
