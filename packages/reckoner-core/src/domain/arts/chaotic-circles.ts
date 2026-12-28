import { wgsl } from '../wgsl/chaotic-circles'
import type { Art, ArtTransition } from '../art'
import { ink } from '../glsl/color'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { SEGMENTS } from '../segments'
import { countOf, toneOf } from '../settings'
import type { Appearance } from '../shader'

type ChaoticCirclesSettings = {
	readonly circles: number
	readonly noise: number
	readonly seed: number
	readonly appearance: Appearance
}

const chaoticCirclesTransition: ArtTransition = { duration: 0.4, uniforms: ['noise', 'circles'], instances: 'circles' }

const vertex = `#version 300 es
uniform vec2 resolution;
uniform float noise;
uniform float time;
uniform float seed;
uniform float circles;
flat out float visibility;
${math}
${hash}

float hash(float n) {
	return hashSin(n * 127.1 + seed * 311.7);
}

void main() {
	float id = float(gl_InstanceID) + 1.0;
	visibility = smoothstep(0.0, 1.0, circles - float(gl_InstanceID));
	float angle = TAU * float(gl_VertexID) / ${SEGMENTS}.0;
	vec2 drift = 0.5 + 0.5 * sin(time * (vec2(hash(id * 1.3), hash(id * 2.1)) + 0.2) * 0.5 + TAU * vec2(hash(id * 3.7), hash(id * 4.9)));
	vec2 offset = (drift - 0.5) * 0.4 * noise;
	float direction = hash(id * 7.7) > 0.5 ? 1.0 : -1.0;
	float speed = direction * mix(0.1, 0.7, hash(id * 9.1));
	float theta = angle - speed * time;
	float wobble = 0.0;
	for (int k = 2; k <= 9; k++) {
		float fk = float(k);
		float phase = TAU * hash(id * 3.1 + fk) + time * (hash(id * 4.3 + fk * 1.9) - 0.5) * 2.4;
		float swell = 0.6 + 0.4 * sin(time * (hash(id * 6.7 + fk * 2.3) + 0.2) * 1.2 + TAU * hash(id * 8.9 + fk));
		wobble += swell * sin(fk * theta + phase) / pow(fk, 0.7);
	}
	float base = mix(0.42, 0.72, hash(id * 5.3));
	float radius = base * (1.0 + noise * 0.35 * wobble);
	vec2 p = offset + radius * heading(angle);
	gl_Position = vec4(p * min(resolution.x, resolution.y) / resolution, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform float tone;
flat in float visibility;
out vec4 color;
${ink}
void main() {
	float alpha = 0.3 * smoothstep(0.0, 0.75 * resolution.y, gl_FragCoord.y * 0.5);
	color = ink(alpha * visibility, tone);
}`

const chaoticCircles: Art<ChaoticCirclesSettings> = {
	name: 'ChaoticCircles',
	shader: { wgsl, vertex, fragment, blend: true, antialias: true, maxPixelRatio: 1, frameRate: Infinity },
	transition: chaoticCirclesTransition,
	defaults: { circles: 83, noise: 0.205, seed: 1, appearance: 'light' },
	uniforms: ({ circles, noise, seed, appearance }) => ({
		circles: countOf(circles, 0),
		noise,
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ circles }) => ({ primitive: 'line-strip', vertices: SEGMENTS + 1, instances: countOf(circles, 0) }),
}

export { chaoticCircles }

export type { ChaoticCirclesSettings }
