import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, cellsOf, gridOf, toneOf } from '../settings'
import type { Appearance } from '../shader'

type MolnarSquaresGradientSettings = {
	readonly columns: number
	readonly rows: number
	readonly smallest: number
	readonly largest: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float smallest;
uniform float largest;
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
	vec2 cell = cellOf(cellIndex, grid);
	vec2 center = origin + (cell + 0.5) * side;
	float size = mix(largest, smallest, cell.x / max(1.0, grid.x - 1.0));
	vec2 from = center + squareCorner(k) * 0.5 * size * side;
	vec2 to = center + squareCorner(mod(k + 1.0, 4.0)) * 0.5 * size * side;
	halfWidth = max(0.5, side * 0.012);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarSquaresGradient: Art<MolnarSquaresGradientSettings> = {
	name: 'MolnarSquaresGradient',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { columns: 16, rows: 16, smallest: 0.1, largest: 0.9, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, smallest, largest, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		smallest: atLeast(smallest, 0),
		largest: atLeast(largest, 0),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * 4,
	}),
}

export { molnarSquaresGradient }

export type { MolnarSquaresGradientSettings }
