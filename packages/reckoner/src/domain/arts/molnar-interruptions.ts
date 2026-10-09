import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink, strokeCover } from '../glsl/color'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { cellsOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type MolnarInterruptionsSettings = {
	readonly columns: number
	readonly rows: number
	readonly interruptions: number
	readonly tilt: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float interruptions;
uniform float tilt;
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

	float broken = step(hash21(cell + seed * 0.1031), interruptions);
	float angle = (hash21(cell.yx + seed * 0.3719 + 17.0) - 0.5) * PI * tilt;

	vec2 along = heading(angle);
	halfWidth = max(0.5, side * 0.03);
	float end = float(gl_VertexID / 2) * 2.0 - 1.0;
	across = (float(gl_VertexID % 2) * 2.0 - 1.0) * (halfWidth + 0.5);

	vec2 position = center + along * end * side * 0.5 + vec2(-along.y, along.x) * across;
	gl_Position = mix(clipFromPixels(position, resolution), vec4(2.0, 2.0, 2.0, 1.0), broken);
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

const molnarInterruptions: Art<MolnarInterruptionsSettings> = {
	name: 'MolnarInterruptions',
	shader: { vertex, fragment, blend: true, animated: false },
	defaults: { columns: 48, rows: 48, interruptions: 0.22, tilt: 0.08, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, interruptions, tilt, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		interruptions: unit(interruptions),
		tilt: unit(tilt),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)),
	}),
}

export { molnarInterruptions }

export type { MolnarInterruptionsSettings }
