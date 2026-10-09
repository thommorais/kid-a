import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, cellsOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type MolnarTrianglePairsSettings = {
	readonly columns: number
	readonly rows: number
	readonly size: number
	readonly scatter: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float size;
uniform float scatter;
uniform float seed;
out float across;
out float halfWidth;
${math}
${hash}
${grid}
${clip}
${edge}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	float id = float(gl_InstanceID);
	float cellIndex = floor(id / 6.0);
	float e = mod(id, 6.0);
	float pair = floor(e / 3.0);
	float k = mod(e, 3.0);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;
	float spin = 0.5 * PI + (hash21(vec2(cellIndex * 5.3, seed * 7.7)) - 0.5) * TAU * scatter + pair * PI;
	float reach = 0.5 * size * side;
	vec2 from = center + heading(spin + TAU * k / 3.0) * reach;
	vec2 to = center + heading(spin + TAU * (k + 1.0) / 3.0) * reach;

	halfWidth = max(0.5, side * 0.012);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarTrianglePairs: Art<MolnarTrianglePairsSettings> = {
	name: 'MolnarTrianglePairs',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { columns: 10, rows: 10, size: 0.8, scatter: 0.5, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, size, scatter, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		size: atLeast(size, 0),
		scatter: unit(scatter),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * 6,
	}),
}

export { molnarTrianglePairs }

export type { MolnarTrianglePairsSettings }
