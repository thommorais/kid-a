import type { ComponentProps, ReactElement } from 'react'
import { simplexNoise } from './lib/simplex-noise'
import { type Shader, useShaderCanvas } from './lib/use-shader-canvas'

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float smallest;
uniform float largest;
uniform float seed;
uniform float wave;
uniform float time;
out vec2 local;
out float halfSize;

${simplexNoise}

vec2 heading(float angle) {
	return vec2(cos(angle), sin(angle));
}

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
	float side = max(1.0, floor(min(resolution.x / grid.x, resolution.y / grid.y)));
	vec2 origin = floor(0.5 * (resolution - grid * side));

	vec2 cell = vec2(mod(float(gl_InstanceID), grid.x), floor(float(gl_InstanceID) / grid.x));
	vec2 center = origin + (cell + 0.5) * side;

	// Two octaves of noise: broad regions plus a finer layer that breaks their edges up.
	// Each slides its own way when wave is on, and the seed picks the headings.
	vec2 broad = cell - wave * time * 0.6 * heading(seed * 2.3 + 0.4);
	vec2 fine = cell - wave * time * 0.9 * heading(seed * 3.7 + 1.1);
	float field = snoise(vec3(broad * 0.13, seed * 11.7 + time * 0.05))
		+ 0.45 * snoise(vec3(fine * 0.31, seed * 5.3 + 40.0 - time * 0.07));

	// Cells group into irregular regions (nearest of a jittered point per block), and each region
	// swells and shrinks at its own rate, so the motion does not read as one sweep.
	vec2 block = cell / 4.5;
	vec2 base = floor(block);
	vec2 region = base;
	float nearest = 1e9;
	for (int j = -1; j <= 1; j++) {
		for (int i = -1; i <= 1; i++) {
			vec2 corner = base + vec2(float(i), float(j));
			float reach = length(corner + vec2(hash(corner + seed), hash(corner.yx + seed * 1.3 + 7.0)) - block);
			if (reach < nearest) {
				nearest = reach;
				region = corner;
			}
		}
	}
	float rate = mix(0.4, 1.6, hash(region + seed * 2.1 + 3.0));
	float phase = 6.2831853 * hash(region.yx + seed * 0.7 + 11.0);
	field += wave * 0.5 * sin(time * rate + phase);
	halfSize = 0.5 * side * largest * mix(smallest, 1.0, smoothstep(-0.6, 0.6, field));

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
	readonly largest?: number
	readonly seed?: number
	readonly wave?: boolean
	readonly appearance?: 'light' | 'dark'
}

const HiddenSquares = ({
	columns = 17,
	rows = 17,
	smallest = 0.25,
	largest = 0.92,
	seed = 1,
	wave = false,
	appearance = 'light',
	...props
}: HiddenSquaresProps): ReactElement => {
	const ref = useShaderCanvas(shader, {
		grid: [Math.max(1, Math.round(columns)), Math.max(1, Math.round(rows))],
		smallest: Math.min(1, Math.max(0, smallest)),
		largest: Math.max(0, largest),
		seed,
		wave: wave ? 1 : 0,
		tone: appearance === 'dark' ? 1 : 0,
	})

	return <canvas ref={ref} aria-hidden {...props} />
}

export { HiddenSquares }

export type { HiddenSquaresProps }
