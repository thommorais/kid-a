import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, cellsOf, gridOf, toneOf, unit } from '../settings'
import { ink } from '../glsl/color'
import type { Appearance } from '../shader'

type MolnarSixteenElementsSettings = {
	readonly columns: number
	readonly rows: number
	readonly size: number
	readonly second: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float size;
uniform float second;
uniform float seed;
out float fade;
${math}
${hash}
${grid}
${clip}
${edge}

const float ARM = 1.0 / 3.0;

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	float id = float(gl_InstanceID);
	float cellIndex = floor(id / 3.0);
	float part = mod(id, 3.0);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;

	vec2 key = vec2(cellIndex * 5.3, seed * 7.7);
	float angle = floor(hash21(key) * 4.0) * 0.5 * PI;
	fade = hash21(key + 41.7) < 0.5 ? 1.0 : second;

	vec2 middle = part == 0.0 ? vec2(-0.5 + 0.5 * ARM, 0.0) : part == 1.0 ? vec2(0.5 - 0.5 * ARM, 0.0) : vec2(0.0, -0.5 + 0.5 * ARM);
	vec2 reach = part == 2.0 ? vec2(0.5 * ARM) : vec2(0.5 * ARM, 0.5);
	vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
	vec2 position = center + turn(middle + corner * reach, angle) * size * side;
	gl_Position = clipFromPixels(position, resolution);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in float fade;
out vec4 color;
${ink}
void main() {
	color = ink(fade, tone);
}`

const molnarSixteenElements: Art<MolnarSixteenElementsSettings> = {
	name: 'MolnarSixteenElements',
	shader: { vertex, fragment, blend: true, animated: false },
	defaults: { columns: 4, rows: 4, size: 0.78, second: 0.55, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, size, second, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		size: atLeast(size, 0),
		second: unit(second),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * 3,
	}),
}

export { molnarSixteenElements }

export type { MolnarSixteenElementsSettings }
