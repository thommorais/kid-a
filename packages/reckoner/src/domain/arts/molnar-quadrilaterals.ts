import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink, strokeCover } from '../glsl/color'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { atLeast, cellsOf, countOf, gridOf, toneOf } from '../settings'
import type { Appearance } from '../shader'

type MolnarQuadrilateralsSettings = {
	readonly columns: number
	readonly rows: number
	readonly levels: number
	readonly disorder: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float levels;
uniform float disorder;
uniform float seed;
out float across;
out float halfWidth;
${hash}
${grid}
${clip}

vec2 corner(vec2 center, float side, float cellIndex, float level, float k) {
	vec2 base = vec2(k == 1.0 || k == 2.0 ? 1.0 : -1.0, k >= 2.0 ? 1.0 : -1.0);
	float shrink = 1.0 - 0.85 * level / levels;
	vec2 key = vec2(cellIndex * 7.13 + k, level + seed * 13.7);
	vec2 stray = vec2(hash21(key), hash21(key + 41.7)) - 0.5;
	return center + (base * shrink * 0.42 + stray * disorder) * side;
}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	float perCell = levels * 4.0;
	float id = float(gl_InstanceID);
	float cellIndex = floor(id / perCell);
	float level = floor(mod(id, perCell) / 4.0);
	float edge = mod(id, 4.0);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;

	vec2 from = corner(center, side, cellIndex, level, edge);
	vec2 to = corner(center, side, cellIndex, level, mod(edge + 1.0, 4.0));
	vec2 along = normalize(to - from + 1e-4);

	halfWidth = max(0.5, side * 0.006);
	across = (float(gl_VertexID % 2) * 2.0 - 1.0) * (halfWidth + 0.5);
	vec2 end = float(gl_VertexID / 2) == 0.0 ? from - along * halfWidth : to + along * halfWidth;
	gl_Position = clipFromPixels(end + vec2(-along.y, along.x) * across, resolution);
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

const molnarQuadrilaterals: Art<MolnarQuadrilateralsSettings> = {
	name: 'MolnarQuadrilaterals',
	shader: { vertex, fragment, blend: true, animated: false },
	defaults: { columns: 5, rows: 5, levels: 4, disorder: 0.12, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, levels, disorder, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		levels: countOf(levels),
		disorder: atLeast(disorder, 0),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows, levels }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * countOf(levels) * 4,
	}),
}

export { molnarQuadrilaterals }

export type { MolnarQuadrilateralsSettings }
