import { wgsl } from '../wgsl/sticks'
import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink, strokeCover } from '../glsl/color'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { cellsOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type SticksSettings = {
	readonly columns: number
	readonly rows: number
	readonly radius: number
	readonly pull: number
	readonly scatter: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform vec2 pointer;
uniform float radius;
uniform float pull;
uniform float scatter;
uniform float seed;
out float across;
out float halfWidth;
${math}
${hash}
${grid}
${clip}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	vec2 cell = cellOf(float(gl_InstanceID), grid);
	vec2 center = origin + (cell + 0.5) * side;

	float field = sin(cell.x * 0.35 + cell.y * 0.13 + seed * 1.7)
		+ sin(cell.x * 0.09 - cell.y * 0.29 + seed * 4.1)
		+ 0.7 * sin((cell.x + cell.y) * 0.25 + seed * 2.9)
		+ 0.5 * sin(cell.x * 0.6 - cell.y * 0.45 + seed * 5.3);
	float angle = field * 1.2 + (hash21(cell + seed * 0.1031) - 0.5) * PI * scatter;

	vec2 toward = pointer - center;
	float weight = pull * (1.0 - smoothstep(0.0, radius * side, length(toward)));
	float turn = mod(atan(toward.y, toward.x) - angle + 0.5 * PI, PI) - 0.5 * PI;
	angle += turn * weight;
	center += normalize(toward + 1e-4) * weight * side * 0.3;

	vec2 along = heading(angle);
	halfWidth = max(0.5, side * 0.025);
	float end = float(gl_VertexID / 2) * 2.0 - 1.0;
	across = (float(gl_VertexID % 2) * 2.0 - 1.0) * (halfWidth + 0.5);

	vec2 position = center + along * end * side * 0.36 + vec2(-along.y, along.x) * across;
	gl_Position = clipFromPixels(position, resolution);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in float across;
in float halfWidth;
out vec4 color;
${ink}
${strokeCover}
void main() {
	color = ink(strokeCover(across, halfWidth), tone);
}`

const sticks: Art<SticksSettings> = {
	name: 'Sticks',
	shader: { wgsl, vertex, fragment, blend: true, pointer: 'hold', animated: false },
	defaults: { columns: 33, rows: 33, radius: 6, pull: 1, scatter: 0.5, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, radius, pull, scatter, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		radius,
		pull: unit(pull),
		scatter: unit(scatter),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)),
	}),
}

export { sticks }

export type { SticksSettings }
