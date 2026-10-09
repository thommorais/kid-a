import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, cellsOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type MolnarDisplacedSquaresSettings = {
	readonly columns: number
	readonly rows: number
	readonly density: number
	readonly smallest: number
	readonly largest: number
	readonly displacement: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float density;
uniform float smallest;
uniform float largest;
uniform float displacement;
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
	vec2 key = vec2(cellIndex * 5.3, seed * 7.7);
	vec2 stray = vec2(hash21(key), hash21(key + 41.7)) - 0.5;
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side + stray * 2.0 * displacement * side;
	float size = mix(smallest, largest, pow(hash21(key + 83.1), 1.5));
	vec2 from = center + squareCorner(k) * 0.5 * size * side;
	vec2 to = center + squareCorner(mod(k + 1.0, 4.0)) * 0.5 * size * side;
	bool absent = hash21(key + 127.9) >= density;
	from = absent ? vec2(-1e5) : from;
	to = absent ? vec2(-1e5) : to;

	halfWidth = max(0.5, side * 0.012);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarDisplacedSquares: Art<MolnarDisplacedSquaresSettings> = {
	name: 'MolnarDisplacedSquares',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: {
		columns: 11,
		rows: 10,
		density: 0.8,
		smallest: 0.1,
		largest: 0.9,
		displacement: 0.3,
		seed: 1,
		appearance: 'light',
	},
	uniforms: ({ columns, rows, density, smallest, largest, displacement, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		density: unit(density),
		smallest: atLeast(smallest, 0),
		largest: atLeast(largest, 0),
		displacement: atLeast(displacement, 0),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * 4,
	}),
}

export { molnarDisplacedSquares }

export type { MolnarDisplacedSquaresSettings }
