import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, cellsOf, gridOf, toneOf } from '../settings'
import type { Appearance } from '../shader'

type MolnarSquarePuzzleSettings = {
	readonly columns: number
	readonly rows: number
	readonly shift: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float shift;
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
	float cellIndex = floor(id / 16.0);
	float piece = floor(mod(id, 16.0) / 4.0);
	float k = mod(id, 4.0);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;
	vec2 quarter = vec2(piece == 1.0 || piece == 2.0 ? 1.0 : -1.0, piece >= 2.0 ? 1.0 : -1.0) * 0.2 * side;
	vec2 key = vec2(cellIndex * 5.3 + piece, seed * 7.7);
	vec2 stray = vec2(hash21(key), hash21(key + 41.7)) - 0.5;
	vec2 piecePos = center + quarter + stray * 2.0 * shift * side;
	vec2 from = piecePos + squareCorner(k) * 0.19 * side;
	vec2 to = piecePos + squareCorner(mod(k + 1.0, 4.0)) * 0.19 * side;
	halfWidth = max(0.5, side * 0.012);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarSquarePuzzle: Art<MolnarSquarePuzzleSettings> = {
	name: 'MolnarSquarePuzzle',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { columns: 8, rows: 8, shift: 0.1, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, shift, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		shift: atLeast(shift, 0),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * 16,
	}),
}

export { molnarSquarePuzzle }

export type { MolnarSquarePuzzleSettings }
