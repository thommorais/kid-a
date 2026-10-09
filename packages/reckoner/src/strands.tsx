import type { ComponentProps, ReactElement } from 'react'
import { type Shader, useShaderCanvas } from './lib/use-shader-canvas'

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float chaos;
uniform float seed;
uniform float fadeFrom;
uniform float time;
out float fade;

void main() {
	float side = max(1.0, floor(min(resolution.x / grid.x, resolution.y / grid.y)));
	vec2 origin = floor(0.5 * (resolution - grid * side));

	float column = mod(float(gl_VertexID), grid.x);
	float row = floor(float(gl_VertexID) / grid.x);
	float depth = row / max(1.0, grid.y - 1.0);

	float sway = sin(column * 0.35 + depth * 3.0 + time * 0.3 + seed * 1.7)
		+ 0.6 * sin(column * 0.17 - depth * 5.0 - time * 0.2 + seed * 4.1)
		+ 0.4 * sin(column * 0.71 + depth * 7.0 + time * 0.15 + seed * 2.9);
	float shift = chaos * sway * smoothstep(0.15, 1.0, depth) * 6.0 * depth;

	vec2 position = origin + (vec2(column + 0.5 + shift, row + 0.5)) * side;
	gl_Position = vec4((position / resolution * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
	fade = fadeFrom < 1.0 ? 1.0 - smoothstep(fadeFrom, 1.0, depth) : 1.0;
	gl_PointSize = max(2.0, side * 0.2);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in float fade;
out vec4 color;
void main() {
	float distance = length(gl_PointCoord - 0.5) * 2.0;
	float cover = fade * (1.0 - smoothstep(0.6, 1.0, distance));
	color = vec4(vec3(tone * cover), cover);
}`

const shader: Shader = {
	vertex,
	fragment,
	blend: true,
	draw: (gl, { grid }) => {
		const [columns, rows] = grid as readonly [number, number]
		gl.drawArrays(gl.POINTS, 0, columns * rows)
	},
}

type StrandsProps = ComponentProps<'canvas'> & {
	readonly columns?: number
	readonly rows?: number
	readonly chaos?: number
	readonly seed?: number
	readonly fadeFrom?: number
	readonly appearance?: 'light' | 'dark'
}

const Strands = ({
	columns = 44,
	rows = 63,
	chaos = 0.8,
	seed = 1,
	fadeFrom = 0.8,
	appearance = 'light',
	...props
}: StrandsProps): ReactElement => {
	const ref = useShaderCanvas(shader, {
		grid: [Math.max(1, Math.round(columns)), Math.max(1, Math.round(rows))],
		chaos,
		seed,
		fadeFrom: Math.min(1, Math.max(0, fadeFrom)),
		tone: appearance === 'dark' ? 1 : 0,
	})

	return <canvas ref={ref} aria-hidden {...props} />
}

export { Strands }

export type { StrandsProps }
