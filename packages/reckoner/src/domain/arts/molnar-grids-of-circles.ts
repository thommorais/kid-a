import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFadeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { cellsOf, countOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type MolnarGridsOfCirclesSettings = {
	readonly columns: number
	readonly rows: number
	readonly rings: number
	readonly variation: number
	readonly seed: number
	readonly appearance: Appearance
}

const SEGMENTS_PER_RING = 48

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float rings;
uniform float variation;
uniform float seed;
out float across;
out float halfWidth;
out float fade;
${math}
${hash}
${grid}
${clip}
${edge}

vec2 squircle(float angle, float reach) {
	vec2 unit = heading(angle);
	return reach * sign(unit) * pow(abs(unit), vec2(0.5));
}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	float id = float(gl_InstanceID);
	float perCell = rings * ${SEGMENTS_PER_RING}.0;
	float cellIndex = floor(id / perCell);
	float ring = floor(mod(id, perCell) / ${SEGMENTS_PER_RING}.0);
	float s = mod(id, ${SEGMENTS_PER_RING}.0);
	vec2 center = origin + (cellOf(cellIndex, grid) + 0.5) * side;

	float count = floor(mix(rings, 2.0 + hash21(vec2(cellIndex * 3.1, seed * 5.7)) * (rings - 1.0), variation));
	float outer = 0.44 * side * mix(0.8, 1.0, hash21(vec2(cellIndex * 4.3, seed * 8.9)));
	vec2 key = vec2(cellIndex * 7.13 + ring, seed * 13.7);
	float reach = outer * (1.0 - ring / max(count, 1.0)) * mix(0.9, 1.0, hash21(key));

	halfWidth = max(0.5, side * mix(0.004, 0.02, hash21(key + 17.3)));
	fade = mix(0.3, 1.0, hash21(key + 29.1));

	vec2 from = center + squircle(TAU * s / ${SEGMENTS_PER_RING}.0, reach);
	vec2 to = center + squircle(TAU * (s + 1.0) / ${SEGMENTS_PER_RING}.0, reach);
	bool unused = ring >= count;
	from = unused ? vec2(-1e5) : from;
	to = unused ? vec2(-1e5) : to;
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarGridsOfCircles: Art<MolnarGridsOfCirclesSettings> = {
	name: 'MolnarGridsOfCircles',
	shader: { vertex, fragment: edgeFadeFragment, blend: true, animated: false },
	defaults: { columns: 12, rows: 12, rings: 7, variation: 0.6, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, rings, variation, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		rings: countOf(rings, 2),
		variation: unit(variation),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows, rings }) => ({
		primitive: 'triangle-strip',
		vertices: 4,
		instances: cellsOf(gridOf(columns, rows)) * countOf(rings, 2) * SEGMENTS_PER_RING,
	}),
}

export { molnarGridsOfCircles }

export type { MolnarGridsOfCirclesSettings }
