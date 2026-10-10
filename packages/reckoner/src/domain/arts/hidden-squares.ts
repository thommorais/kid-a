import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink } from '../glsl/color'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { simplexNoise } from '../glsl/simplex-noise'
import { atLeast, cellsOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type HiddenSquaresSettings = {
	readonly columns: number
	readonly rows: number
	readonly smallest: number
	readonly largest: number
	readonly seed: number
	readonly wave: boolean
	readonly appearance: Appearance
}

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
${math}
${hash}
${simplexNoise}
${grid}
${clip}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	vec2 cell = cellOf(float(gl_InstanceID), grid);
	vec2 center = origin + (cell + 0.5) * side;

	vec2 broad = cell - wave * time * 0.6 * heading(seed * 2.3 + 0.4);
	vec2 fine = cell - wave * time * 0.9 * heading(seed * 3.7 + 1.1);
	float field = snoise(vec3(broad * 0.13, seed * 11.7 + time * 0.05))
		+ 0.45 * snoise(vec3(fine * 0.31, seed * 5.3 + 40.0 - time * 0.07));

	vec2 block = cell / 4.5;
	vec2 base = floor(block);
	vec2 region = base;
	float nearest = 1e9;
	for (int j = -1; j <= 1; j++) {
		for (int i = -1; i <= 1; i++) {
			vec2 corner = base + vec2(float(i), float(j));
			float reach = length(corner + vec2(hash21(corner + seed), hash21(corner.yx + seed * 1.3 + 7.0)) - block);
			if (reach < nearest) {
				nearest = reach;
				region = corner;
			}
		}
	}
	float rate = mix(0.4, 1.6, hash21(region + seed * 2.1 + 3.0));
	float phase = TAU * hash21(region.yx + seed * 0.7 + 11.0);
	field += wave * 0.5 * sin(time * rate + phase);
	halfSize = 0.5 * side * largest * mix(smallest, 1.0, smoothstep(-0.6, 0.6, field));

	vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
	local = corner * (halfSize + 1.0);
	gl_Position = clipFromPixels(center + local, resolution);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in vec2 local;
in float halfSize;
out vec4 color;
${ink}
void main() {
	vec2 inside = clamp(halfSize - abs(local) + 0.5, 0.0, 1.0);
	color = ink(inside.x * inside.y, tone);
}`

const hiddenSquares: Art<HiddenSquaresSettings> = {
	name: 'HiddenSquares',
	shader: { vertex, fragment, blend: true },
	defaults: { columns: 17, rows: 17, smallest: 0.25, largest: 0.92, seed: 1, wave: false, appearance: 'light' },
	uniforms: ({ columns, rows, smallest, largest, seed, wave, appearance }) => ({
		grid: gridOf(columns, rows),
		smallest: unit(smallest),
		largest: atLeast(largest, 0),
		seed,
		wave: wave ? 1 : 0,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)),
	}),
}

export { hiddenSquares }

export type { HiddenSquaresSettings }
