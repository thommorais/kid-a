import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { edge, edgeFragment } from '../glsl/edge'
import { grid } from '../glsl/grid'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, toneOf } from '../settings'
import type { Appearance } from '../shader'

type MolnarConcentricSpiralSettings = {
	readonly turns: number
	readonly wobble: number
	readonly seed: number
	readonly appearance: Appearance
}

const STEPS_PER_TURN = 48

const stepsOf = (turns: number): number => Math.max(1, Math.round(atLeast(turns, 0) * STEPS_PER_TURN))

const vertex = `#version 300 es
uniform vec2 resolution;
uniform float turns;
uniform float steps;
uniform float wobble;
uniform float seed;
out float across;
out float halfWidth;
${math}
${hash}
${grid}
${clip}
${edge}

vec2 spiral(float k) {
	float t = k / steps;
	float reach = 0.45 * min(resolution.x, resolution.y) * t * (1.0 + wobble * (hash11(k + seed * 13.7) - 0.5));
	return 0.5 * resolution + heading(TAU * turns * t) * reach;
}

void main() {
	float id = float(gl_InstanceID);
	vec2 from = spiral(id);
	vec2 to = spiral(id + 1.0);
	halfWidth = max(0.5, 0.5);
	gl_Position = edgeVertex(from, to, halfWidth, resolution, across);
}`

const molnarConcentricSpiral: Art<MolnarConcentricSpiralSettings> = {
	name: 'MolnarConcentricSpiral',
	shader: { vertex, fragment: edgeFragment, blend: true, animated: false },
	defaults: { turns: 8, wobble: 0.1, seed: 1, appearance: 'light' },
	uniforms: ({ turns, wobble, seed, appearance }) => ({
		turns: atLeast(turns, 0),
		steps: stepsOf(turns),
		wobble: atLeast(wobble, 0),
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ turns }) => ({ primitive: 'triangle-strip', vertices: 4, instances: stepsOf(turns) }),
}

export { molnarConcentricSpiral }

export type { MolnarConcentricSpiralSettings }
