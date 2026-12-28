import { wgsl } from '../wgsl/triangles'
import type { Art } from '../art'
import { ink } from '../glsl/color'
import { fullscreenVertex } from '../glsl/fullscreen'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { gridOf, toneOf } from '../settings'
import { type Appearance, fullscreenTriangle } from '../shader'

type TrianglesSettings = {
	readonly columns: number
	readonly rows: number
	readonly chaos: number
	readonly seed: number
	readonly appearance: Appearance
}

const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 grid;
uniform float chaos;
uniform float seed;
uniform float time;
uniform float tone;
out vec4 color;
${hash}
${grid}
${ink}

float cellHash(vec2 p) {
	return hash21(p + seed * 0.1031);
}

void main() {
	float side = gridSide(resolution, grid);
	vec2 origin = gridOrigin(resolution, grid, side);
	vec2 p = (vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) - origin) / side;
	float inside = step(0.0, p.x) * step(0.0, p.y) * step(p.x, grid.x - 0.001) * step(p.y, grid.y - 0.001);
	vec2 id = floor(p);
	vec2 uv = fract(p);

	float depth = id.y / grid.y;
	float disorder = smoothstep(1.0 - chaos, 1.0, depth + 0.1 * sin(time * 0.25 + id.x * 0.11));

	float px = mod(id.x, 2.0);
	float py = mod(id.y, 2.0);
	float ordered = py < 0.5 ? (px < 0.5 ? 3.0 : 0.0) : (px < 0.5 ? 2.0 : 1.0);
	float epoch = floor(time * 0.5 + cellHash(id + 7.0) * 4.0);
	float random = floor(cellHash(id + epoch * 13.7 + 3.0) * 4.0);
	float corner = cellHash(id) < disorder ? random : ordered;

	vec2 q = uv;
	if (corner == 1.0 || corner == 2.0) q.x = 1.0 - q.x;
	if (corner == 2.0 || corner == 3.0) q.y = 1.0 - q.y;

	float edge = q.x + q.y - 1.0;
	float aa = 0.75 / side;
	color = ink(inside * (1.0 - smoothstep(-aa, aa, edge)), tone);
}`

const triangles: Art<TrianglesSettings> = {
	name: 'Triangles',
	shader: { wgsl, vertex: fullscreenVertex, fragment },
	defaults: { columns: 80, rows: 50, chaos: 0.65, seed: 1, appearance: 'light' },
	uniforms: ({ columns, rows, chaos, seed, appearance }) => ({
		grid: gridOf(columns, rows),
		chaos,
		seed,
		tone: toneOf(appearance),
	}),
	draw: () => fullscreenTriangle,
}

export { triangles }

export type { TrianglesSettings }
