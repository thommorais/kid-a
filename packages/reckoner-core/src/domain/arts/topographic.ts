import { wgsl } from '../wgsl/topographic'
import type { Art } from '../art'
import { ink } from '../glsl/color'
import { fullscreenVertex } from '../glsl/fullscreen'
import { simplexNoise } from '../glsl/simplex-noise'
import { atLeast, countOf, toneOf } from '../settings'
import { type Appearance, fullscreenTriangle } from '../shader'

type TopographicSettings = {
	readonly levels: number
	readonly scale: number
	readonly seed: number
	readonly appearance: Appearance
}

const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;
uniform float seed;
uniform float levels;
uniform float scale;
uniform float tone;
out vec4 color;
${simplexNoise}
${ink}

float terrain(vec3 at) {
	float sum = 0.0;
	float amplitude = 1.0;
	float total = 0.0;
	for (int octave = 0; octave < 4; octave++) {
		sum += amplitude * snoise(vec3(at.xy * exp2(float(octave)), at.z));
		total += amplitude;
		amplitude *= 0.5;
	}
	return sum / total;
}

void main() {
	vec2 pixel = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y);
	float extent = min(resolution.x, resolution.y);

	vec3 at = vec3(pixel / extent * 2.7 * scale + seed * 13.1, time * 0.15 + seed * 7.3);
	float height = 0.5 + 0.9 * terrain(at);

	float lift = max(0.0, 1.0 - length(pixel - pointer) / (0.2 * extent));
	height += 0.3 * lift * lift;

	float v = height * (levels + 1.0);
	float level = floor(v + 0.5);
	float lineDistance = abs(v - level) / max(fwidth(v), 1e-4);
	bool major = mod(level - 1.0, 5.0) < 0.5;
	float cover = clamp((major ? 0.8 : 0.5) - lineDistance + 0.5, 0.0, 1.0);
	cover *= step(1.0, level) * step(level, levels);

	float middle = 1.0 - abs(level / (levels + 1.0) - 0.5) * 2.0;
	float alpha = cover * (0.3 + 0.7 * middle) * (major ? 1.0 : 0.7);
	color = ink(alpha, tone);
}`

const topographic: Art<TopographicSettings> = {
	name: 'Topographic',
	shader: { wgsl, vertex: fullscreenVertex, fragment, blend: true, pointer: 'hold' },
	defaults: { levels: 14, scale: 1, seed: 1, appearance: 'light' },
	uniforms: ({ levels, scale, seed, appearance }) => ({
		levels: countOf(levels),
		scale: atLeast(scale, 0.1),
		seed,
		tone: toneOf(appearance),
	}),
	draw: () => fullscreenTriangle,
}

export { topographic }

export type { TopographicSettings }
