import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, gridOf, toneOf } from '../settings'
import type { Appearance } from '../shader'

type MolnarDisorderGridSettings = {
	readonly columns: number
	readonly rows: number
	readonly disorder: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform vec2 lattice;
uniform float disorder;
uniform float seed;
out float across;
out float halfWidth;
${math}
${hash}
${grid}
${clip}
${edge}

vec2 node(vec2 index, vec2 origin, float side) {
	float reach = disorder * index.x / lattice.x;
	vec2 stray = vec2(hash21(index + seed * 13.7), hash21(index.yx + seed * 5.3 + 41.7)) - 0.5;
	return origin + (index + 0.5 + stray * reach) * side;
}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	float id = float(gl_InstanceID);
	float horizontal = lattice.x * (lattice.y + 1.0);
	vec2 start;
	vec2 stride;
	if (id < horizontal) {
		start = vec2(mod(id, lattice.x), floor(id / lattice.x));
		stride = vec2(1.0, 0.0);
	} else {
		float rest = id - horizontal;
		start = vec2(mod(rest, lattice.x + 1.0), floor(rest / (lattice.x + 1.0)));
		stride = vec2(0.0, 1.0);
	}
	vec2 from = node(start, origin, side);
	vec2 to = node(start + stride, origin, side);
	halfWidth = max(0.5, side * 0.02);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarDisorderGrid: Art<MolnarDisorderGridSettings> = {
	name: 'MolnarDisorderGrid',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { columns: 14, rows: 14, disorder: 1.2, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, disorder, seed, appearance }) => {
		const [c, r] = gridOf(columns, rows)
		return { grid: [c + 1, r + 1], lattice: [c, r], disorder: atLeast(disorder, 0), seed, tone: toneOf(appearance) }
	},
	draw: ({ columns, rows }) => {
		const [c, r] = gridOf(columns, rows)
		return { primitive: 'triangle-strip', vertices: 4, instances: c * (r + 1) + (c + 1) * r }
	},
}

export { molnarDisorderGrid }

export type { MolnarDisorderGridSettings }
