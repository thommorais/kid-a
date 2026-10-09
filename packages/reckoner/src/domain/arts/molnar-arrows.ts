import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { cellsOf, gridOf, toneOf, unit, atLeast } from '../settings'
import type { Appearance } from '../shader'

type MolnarArrowsSettings = {
	readonly columns: number
	readonly rows: number
	readonly scatter: number
	readonly head: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float scatter;
uniform float head;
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
	float cellIndex = floor(id / 3.0);
	float part = mod(id, 3.0);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;
	vec2 dir = heading((hash21(vec2(cellIndex * 3.7, seed * 9.1)) - 0.5) * TAU * scatter);
	vec2 tip = center + dir * 0.4 * side;
	float wing = part == 1.0 ? 0.5 : -0.5;
	vec2 from = part == 0.0 ? center - dir * 0.4 * side : tip;
	vec2 to = part == 0.0 ? tip : tip - turn(dir, wing) * head * side;
	halfWidth = max(0.5, side * 0.012);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarArrows: Art<MolnarArrowsSettings> = {
	name: 'MolnarArrows',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { columns: 12, rows: 12, scatter: 1, head: 0.3, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, scatter, head, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		scatter: unit(scatter),
		head: atLeast(head, 0),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * 3,
	}),
}

export { molnarArrows }

export type { MolnarArrowsSettings }
