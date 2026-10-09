import type { ComponentProps, ReactElement } from 'react'
import { type Shader, useShaderCanvas } from './lib/use-shader-canvas'

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float smallest;
uniform float seed;
uniform float wave;
uniform float time;
out vec2 local;
out float halfSize;

void main() {
	float side = max(1.0, floor(min(resolution.x / grid.x, resolution.y / grid.y)));
	vec2 origin = floor(0.5 * (resolution - grid * side));

	vec2 cell = vec2(mod(float(gl_InstanceID), grid.x), floor(float(gl_InstanceID) / grid.x));
	vec2 center = origin + (cell + 0.5) * side;

	float field = sin(cell.x * 0.38 + cell.y * 0.22 + seed * 1.7 + time * 0.25)
		+ sin(cell.x * 0.21 - cell.y * 0.4 + seed * 4.1 - time * 0.2)
		+ 0.6 * sin((cell.x + cell.y) * 0.3 + seed * 2.9 + time * 0.16);
	field = mix(field, 0.3 * field, wave) + wave * 1.8 * sin(length(cell + 0.5 - 0.5 * grid) * 0.8 - time * 2.2);
	halfSize = 0.5 * side * 0.92 * mix(smallest, 1.0, smoothstep(-1.8, 1.8, field));

	vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
	local = corner * (halfSize + 1.0);
	gl_Position = vec4(((center + local) / resolution * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in vec2 local;
in float halfSize;
out vec4 color;
void main() {
	vec2 inside = clamp(halfSize - abs(local) + 0.5, 0.0, 1.0);
	float cover = inside.x * inside.y;
	color = vec4(vec3(tone * cover), cover);
}`

const shader: Shader = {
	vertex,
	fragment,
	blend: true,
	draw: (gl, { grid }) => {
		const [columns, rows] = grid as readonly [number, number]
		gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, columns * rows)
	},
}

type HiddenSquaresProps = ComponentProps<'canvas'> & {
	readonly columns?: number
	readonly rows?: number
	readonly smallest?: number
	readonly seed?: number
	readonly wave?: boolean
	readonly appearance?: 'light' | 'dark'
}

const HiddenSquares = ({
	columns = 17,
	rows = 17,
	smallest = 0.25,
	seed = 1,
	wave = false,
	appearance = 'light',
	...props
}: HiddenSquaresProps): ReactElement => {
	const ref = useShaderCanvas(shader, {
		grid: [Math.max(1, Math.round(columns)), Math.max(1, Math.round(rows))],
		smallest: Math.min(1, Math.max(0, smallest)),
		seed,
		wave: wave ? 1 : 0,
		tone: appearance === 'dark' ? 1 : 0,
	})

	return <canvas ref={ref} aria-hidden {...props} />
}

export { HiddenSquares }

export type { HiddenSquaresProps }
