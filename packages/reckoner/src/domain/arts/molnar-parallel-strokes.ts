import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { cellsOf, countOf, gridOf, toneOf } from '../settings'
import type { Appearance } from '../shader'

type MolnarParallelStrokesSettings = {
	readonly columns: number
	readonly rows: number
	readonly strokes: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float strokes;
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
	float cellIndex = floor(id / strokes);
	float k = mod(id, strokes);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;
	vec2 dir = heading(PI * hash21(vec2(cellIndex * 3.7, seed * 9.1)));
	vec2 nrm = vec2(-dir.y, dir.x);
	vec2 shift = nrm * ((k + 0.5) / strokes - 0.5) * 0.8 * side;
	vec2 from = center + shift - dir * 0.4 * side;
	vec2 to = center + shift + dir * 0.4 * side;

	halfWidth = max(0.5, side * 0.012);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarParallelStrokes: Art<MolnarParallelStrokesSettings> = {
	name: 'MolnarParallelStrokes',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { columns: 8, rows: 8, strokes: 7, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, strokes, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		strokes: countOf(strokes),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows, strokes }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * countOf(strokes),
	}),
}

export { molnarParallelStrokes }

export type { MolnarParallelStrokesSettings }
