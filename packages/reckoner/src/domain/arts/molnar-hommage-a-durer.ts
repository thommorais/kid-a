import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink, strokeCover } from '../glsl/color'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { atLeast, cellsOf, countOf, gridOf, toneOf } from '../settings'
import type { Appearance } from '../shader'

type MolnarHommageADurerSettings = {
	readonly columns: number
	readonly rows: number
	readonly points: number
	readonly spread: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float points;
uniform float spread;
uniform float seed;
out float across;
out float halfWidth;
${hash}
${grid}
${clip}

vec2 node(vec2 center, float side, float cellIndex, float k) {
	vec2 key = vec2(cellIndex * 7.13 + k, seed * 13.7);
	vec2 stray = vec2(hash21(key), hash21(key + 41.7)) - 0.5;
	return center + stray * spread * side;
}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	float perCell = points - 1.0;
	float id = float(gl_InstanceID);
	float cellIndex = floor(id / perCell);
	float edge = mod(id, perCell);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;

	vec2 from = node(center, side, cellIndex, edge);
	vec2 to = node(center, side, cellIndex, edge + 1.0);
	vec2 along = normalize(to - from + 1e-4);

	halfWidth = max(0.5, side * 0.012);
	across = (float(gl_VertexID % 2) * 2.0 - 1.0) * (halfWidth + 0.5);
	vec2 end = float(gl_VertexID / 2) == 0.0 ? from - along * halfWidth : to + along * halfWidth;
	gl_Position = clipFromPixels(end + vec2(-along.y, along.x) * across, resolution);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in float across;
in float halfWidth;
out vec4 color;
${ink}
${strokeCover}
void main() {
	color = ink(strokeCover(across, halfWidth), tone);
}`

const molnarHommageADurer: Art<MolnarHommageADurerSettings> = {
	name: 'MolnarHommageADurer',
	shader: { vertex, fragment, blend: true, animated: false },
	defaults: { columns: 14, rows: 16, points: 12, spread: 0.8, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, points, spread, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		points: countOf(points, 2),
		spread: atLeast(spread, 0),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows, points }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * (countOf(points, 2) - 1),
	}),
}

export { molnarHommageADurer }

export type { MolnarHommageADurerSettings }
