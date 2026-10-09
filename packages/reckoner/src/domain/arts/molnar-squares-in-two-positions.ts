import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, cellsOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type MolnarSquaresInTwoPositionsSettings = {
	readonly columns: number
	readonly rows: number
	readonly angle: number
	readonly share: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float angle;
uniform float share;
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
	float cellIndex = floor(id / 4.0);
	float k = mod(id, 4.0);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;
	float tilted = step(hash21(vec2(cellIndex * 5.3, seed * 7.7)), share);
	float spin = tilted * angle;
	vec2 from = center + turn(squareCorner(k), spin) * 0.35 * side;
	vec2 to = center + turn(squareCorner(mod(k + 1.0, 4.0)), spin) * 0.35 * side;

	halfWidth = max(0.5, side * 0.012);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarSquaresInTwoPositions: Art<MolnarSquaresInTwoPositionsSettings> = {
	name: 'MolnarSquaresInTwoPositions',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { columns: 12, rows: 12, angle: 20, share: 0.5, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, angle, share, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		angle: (atLeast(angle, 0) * Math.PI) / 180,
		share: unit(share),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * 4,
	}),
}

export { molnarSquaresInTwoPositions }

export type { MolnarSquaresInTwoPositionsSettings }
