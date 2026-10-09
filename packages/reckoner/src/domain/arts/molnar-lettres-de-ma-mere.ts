import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, cellsOf, countOf, gridOf, toneOf } from '../settings'
import type { Appearance } from '../shader'

type MolnarLettresDeMaMereSettings = {
	readonly columns: number
	readonly rows: number
	readonly points: number
	readonly slant: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float points;
uniform float slant;
uniform float seed;
out float across;
out float halfWidth;
${math}
${hash}
${grid}
${clip}
${edge}

vec2 mark(vec2 center, float side, float cellIndex, float k) {
	vec2 key = vec2(cellIndex * 7.13 + k, seed * 13.7);
	vec2 p = vec2(hash21(key), hash21(key + 41.7)) - 0.5;
	return center + vec2(p.x * 0.5 + p.y * slant, p.y * 0.9) * side;
}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	float id = float(gl_InstanceID);
	float perGlyph = points - 1.0;
	float cellIndex = floor(id / perGlyph);
	float e = mod(id, perGlyph);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;
	vec2 from = mark(center, side, cellIndex, e);
	vec2 to = mark(center, side, cellIndex, e + 1.0);
	halfWidth = max(0.5, side * 0.012);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarLettresDeMaMere: Art<MolnarLettresDeMaMereSettings> = {
	name: 'MolnarLettresDeMaMere',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { columns: 30, rows: 12, points: 6, slant: 0.4, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, points, slant, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		points: countOf(points, 2),
		slant: atLeast(slant, 0),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows, points }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * (countOf(points, 2) - 1),
	}),
}

export { molnarLettresDeMaMere }

export type { MolnarLettresDeMaMereSettings }
