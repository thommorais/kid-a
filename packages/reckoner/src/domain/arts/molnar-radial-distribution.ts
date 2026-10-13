import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { countOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type MolnarRadialDistributionSettings = {
	readonly rays: number
	readonly inner: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform float inner;
uniform float seed;
out float across;
out float halfWidth;
${math}
${hash}
${grid}
${clip}
${edge}

void main() {
	float id = float(gl_InstanceID);
	float angle = TAU * hash11(id * 1.7 + seed * 9.1);
	float a = mix(inner, 1.0, hash11(id * 2.3 + seed * 3.3 + 0.5));
	float b = mix(inner, 1.0, hash11(id * 3.1 + seed * 5.9 + 0.25));
	float reach = 0.45 * min(resolution.x, resolution.y);
	vec2 dir = heading(angle);
	vec2 from = 0.5 * resolution + dir * reach * min(a, b);
	vec2 to = 0.5 * resolution + dir * reach * max(a, b);
	halfWidth = max(0.5, 0.5);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarRadialDistribution: Art<MolnarRadialDistributionSettings> = {
	name: 'MolnarRadialDistribution',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { rays: 160, inner: 0.12, seed: 1, appearance: 'light' },
	uniforms: ({ inner, seed, appearance }) => ({ inner: unit(inner), seed, tone: toneOf(appearance) }),
	draw: ({ rays }) => ({ primitive: 'triangle-strip', vertices: 4, instances: countOf(rays, 0) }),
}

export { molnarRadialDistribution }

export type { MolnarRadialDistributionSettings }
