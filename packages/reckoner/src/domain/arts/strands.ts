import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink } from '../glsl/color'
import { grid } from '../glsl/grid'
import { cellsOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type StrandsSettings = {
	readonly columns: number
	readonly rows: number
	readonly chaos: number
	readonly seed: number
	readonly fadeFrom: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float chaos;
uniform float seed;
uniform float fadeFrom;
uniform float time;
out float fade;
${grid}
${clip}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);

	vec2 cell = cellOf(float(gl_VertexID), grid);
	float depth = cell.y / max(1.0, grid.y - 1.0);

	float sway = sin(cell.x * 0.35 + depth * 3.0 + time * 0.3 + seed * 1.7)
		+ 0.6 * sin(cell.x * 0.17 - depth * 5.0 - time * 0.2 + seed * 4.1)
		+ 0.4 * sin(cell.x * 0.71 + depth * 7.0 + time * 0.15 + seed * 2.9);
	float shift = chaos * sway * smoothstep(0.15, 1.0, depth) * 6.0 * depth;

	vec2 position = origin + vec2(cell.x + 0.5 + shift, cell.y + 0.5) * side;
	gl_Position = clipFromPixels(position, resolution);
	fade = fadeFrom < 1.0 ? 1.0 - smoothstep(fadeFrom, 1.0, depth) : 1.0;
	gl_PointSize = max(2.0, side * 0.2);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in float fade;
out vec4 color;
${ink}
void main() {
	float radial = length(gl_PointCoord - 0.5) * 2.0;
	color = ink(fade * (1.0 - smoothstep(0.6, 1.0, radial)), tone);
}`

const strands: Art<StrandsSettings> = {
	name: 'Strands',
	shader: { vertex, fragment, blend: true },
	defaults: { columns: 44, rows: 63, chaos: 0.8, seed: 1, fadeFrom: 0.8, appearance: 'light' },
	uniforms: ({ columns, rows, chaos, seed, fadeFrom, appearance }) => ({
		grid: gridOf(columns, rows),
		chaos,
		seed,
		fadeFrom: unit(fadeFrom),
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({ primitive: 'points', vertices: cellsOf(gridOf(columns, rows)) }),
}

export { strands }

export type { StrandsSettings }
