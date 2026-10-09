import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink } from '../glsl/color'
import { edge } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { simplexNoise } from '../glsl/simplex-noise'
import { atLeast, cellsOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type MolnarSquaresInTwoPositionsSettings = {
	readonly columns: number
	readonly rows: number
	readonly size: number
	readonly angle: number
	readonly share: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float size;
uniform float angle;
uniform float share;
uniform float seed;
${math}
${hash}
${simplexNoise}
${grid}
${clip}
${edge}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	vec2 cell = cellOf(float(gl_InstanceID), grid);
	vec2 center = origin + (cell + 0.5) * side;

	float field = snoise(vec3(cell * 0.22, seed * 3.1)) + (hash21(cell + seed * 0.1031) - 0.5);
	float turned = step(field, (share - 0.5) * 2.0);
	vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
	vec2 position = center + turn(corner, turned * angle) * 0.5 * size * side;
	gl_Position = clipFromPixels(position, resolution);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
out vec4 color;
${ink}
void main() {
	color = ink(1.0, tone);
}`

const molnarSquaresInTwoPositions: Art<MolnarSquaresInTwoPositionsSettings> = {
	name: 'MolnarSquaresInTwoPositions',
	shader: { vertex, fragment, blend: true, antialias: true, animated: false },
	defaults: { columns: 25, rows: 25, size: 0.62, angle: 45, share: 0.5, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, size, angle, share, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		size: atLeast(size, 0),
		angle: (atLeast(angle, 0) * Math.PI) / 180,
		share: unit(share),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)),
	}),
}

export { molnarSquaresInTwoPositions }

export type { MolnarSquaresInTwoPositionsSettings }
