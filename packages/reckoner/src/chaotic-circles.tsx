import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import { type ComponentProps, type ReactElement, useEffect, useRef } from 'react'
import { createProgram } from './lib/webgl'

const SEGMENTS = 256

const vertex = `#version 300 es
uniform vec2 resolution;
uniform float noise;
uniform float time;
uniform float seed;

float hash(float n) {
	return fract(sin(n * 127.1 + seed * 311.7) * 43758.5453);
}

void main() {
	float id = float(gl_InstanceID) + 1.0;
	float angle = 6.2831853 * float(gl_VertexID) / ${SEGMENTS}.0;
	vec2 drift = 0.5 + 0.5 * sin(time * (vec2(hash(id * 1.3), hash(id * 2.1)) + 0.2) * 0.5 + 6.2831853 * vec2(hash(id * 3.7), hash(id * 4.9)));
	vec2 offset = (drift - 0.5) * 0.4 * noise;
	float direction = hash(id * 7.7) > 0.5 ? 1.0 : -1.0;
	float speed = direction * mix(0.1, 0.7, hash(id * 9.1));
	float theta = angle - speed * time;
	float wobble = 0.0;
	for (int k = 2; k <= 9; k++) {
		float fk = float(k);
		float phase = 6.2831853 * hash(id * 3.1 + fk) + time * (hash(id * 4.3 + fk * 1.9) - 0.5) * 2.4;
		float swell = 0.6 + 0.4 * sin(time * (hash(id * 6.7 + fk * 2.3) + 0.2) * 1.2 + 6.2831853 * hash(id * 8.9 + fk));
		wobble += swell * sin(fk * theta + phase) / pow(fk, 0.7);
	}
	float base = mix(0.42, 0.72, hash(id * 5.3));
	float radius = base * (1.0 + noise * 0.35 * wobble);
	vec2 p = offset + radius * vec2(cos(angle), sin(angle));
	gl_Position = vec4(p * min(resolution.x, resolution.y) / resolution, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform float ink;
out vec4 color;
void main() {
	float alpha = 0.3 * smoothstep(0.0, 0.75 * resolution.y, gl_FragCoord.y * 0.5);
	color = vec4(vec3(ink * alpha), alpha);
}`

type ChaoticCirclesProps = ComponentProps<'canvas'> & {
	readonly circles?: number
	readonly noise?: number
	readonly seed?: number
	readonly appearance?: 'light' | 'dark'
}

const ChaoticCircles = ({
	circles = 83,
	noise = 0.205,
	seed = 1,
	appearance = 'light',
	...props
}: ChaoticCirclesProps): ReactElement => {
	const ref = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = ref.current
		const gl = canvas?.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: true })
		if (!canvas || !gl) return

		const compiled = createProgram(gl, vertex, fragment)
		if (!compiled) return

		gl.enable(gl.BLEND)
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

		const resolution = gl.getUniformLocation(compiled.program, 'resolution')
		const noiseLocation = gl.getUniformLocation(compiled.program, 'noise')
		const seedLocation = gl.getUniformLocation(compiled.program, 'seed')
		const inkLocation = gl.getUniformLocation(compiled.program, 'ink')
		const timeLocation = gl.getUniformLocation(compiled.program, 'time')

		const draw = (now = 0): void => {
			const width = Math.max(1, Math.round(canvas.clientWidth))
			const height = Math.max(1, Math.round(canvas.clientHeight))
			if (canvas.width !== width || canvas.height !== height) {
				canvas.width = width
				canvas.height = height
			}
			gl.viewport(0, 0, width, height)
			gl.uniform2f(resolution, width, height)
			gl.uniform1f(noiseLocation, noise)
			gl.uniform1f(seedLocation, seed)
			gl.uniform1f(inkLocation, appearance === 'dark' ? 1 : 0)
			gl.uniform1f(timeLocation, now / 1000)
			gl.clearColor(0, 0, 0, 0)
			gl.clear(gl.COLOR_BUFFER_BIT)
			gl.drawArraysInstanced(gl.LINE_STRIP, 0, SEGMENTS + 1, Math.max(0, Math.round(circles)))
		}

		let frame = 0
		const tick = (now: number): void => {
			draw(now)
			frame = requestAnimationFrame(tick)
		}

		draw()
		if (!prefersReducedMotion()) frame = requestAnimationFrame(tick)
		const observer = new ResizeObserver(() => draw(performance.now()))
		observer.observe(canvas)

		return () => {
			cancelAnimationFrame(frame)
			observer.disconnect()
			compiled.dispose()
		}
	}, [circles, noise, seed, appearance])

	return <canvas ref={ref} aria-hidden {...props} />
}

export { ChaoticCircles }

export type { ChaoticCirclesProps }
