import { wgsl } from '../wgsl/noise-circle'
import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink, strokeCover } from '../glsl/color'
import { math } from '../glsl/math'
import { simplexNoise } from '../glsl/simplex-noise'
import { SEGMENTS } from '../segments'
import { countOf, toneOf } from '../settings'
import type { Appearance } from '../shader'

type NoiseCircleSettings = {
	readonly rings: number
	readonly noise: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform float noise;
uniform float seed;
uniform float time;
uniform float rings;
out float across;
out float halfWidth;
out float fade;
${math}
${simplexNoise}
${clip}

vec2 ring(float angle, float t) {
	vec3 at = vec3(0.9 * heading(angle), 2.8 * t + seed * 17.3 + time * 0.05);
	float radius = 0.176 + 0.824 * pow(t, 1.37) + noise * mix(0.08, 0.18, t) * snoise(at);
	return radius * heading(angle);
}

void main() {
	float t = float(gl_InstanceID) / max(1.0, rings - 1.0);
	float angle = TAU * float(gl_VertexID / 2) / ${SEGMENTS}.0;
	float delta = TAU / ${SEGMENTS}.0 * 0.5;

	vec2 tangent = normalize(ring(angle + delta, t) - ring(angle - delta, t));
	halfWidth = 0.5;
	fade = mix(0.15, 1.0, t);
	across = (float(gl_VertexID % 2) * 2.0 - 1.0) * (halfWidth + 0.5);

	float scale = 0.4 * min(resolution.x, resolution.y);
	vec2 position = 0.5 * resolution + ring(angle, t) * scale + vec2(-tangent.y, tangent.x) * across;
	gl_Position = clipFromPixels(position, resolution);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in float across;
in float halfWidth;
in float fade;
out vec4 color;
${ink}
${strokeCover}
void main() {
	color = ink(0.85 * fade * strokeCover(across, halfWidth), tone);
}`

const noiseCircle: Art<NoiseCircleSettings> = {
	name: 'NoiseCircle',
	shader: { wgsl, vertex, fragment, blend: true },
	defaults: { rings: 32, noise: 1, seed: 1, appearance: 'light' },
	uniforms: ({ rings, noise, seed, appearance }) => ({ rings: countOf(rings), noise, seed, tone: toneOf(appearance) }),
	draw: ({ rings }) => ({ primitive: 'triangle-strip', vertices: (SEGMENTS + 1) * 2, instances: countOf(rings) }),
}

export { noiseCircle }

export type { NoiseCircleSettings }
