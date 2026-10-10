import { clamp } from '@journ/fitter-happier/clamp'
import type { Art } from '../art'
import { mono } from '../glsl/color'
import { fullscreenVertex } from '../glsl/fullscreen'
import { valueNoise } from '../glsl/value-noise'
import { toneOf } from '../settings'
import { type Appearance, fullscreenTriangle } from '../shader'

type PaintedStrataSettings = {
	readonly layers: number
	readonly speed: number
	readonly seed: number
	readonly appearance: Appearance
}

const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;
uniform float seed;
uniform float layers;
uniform float speed;
uniform float tone;
out vec4 color;
${valueNoise}
${mono}

vec2 tectonicWarp(vec2 uv, float t) {
	float slow = t * 0.15;
	float warpX = fbm(uv * 1.5 + vec2(slow * 0.7, slow * 0.3), 5) - 0.5;
	float warpY = fbm(uv * 1.5 + vec2(slow * 0.5 + 50.0, slow * 0.8 + 30.0), 5) - 0.5;
	float compress = sin(uv.x * 2.0 + slow * 0.4) * 0.08;
	float shear = sin(uv.y * 3.0 + slow * 0.6) * 0.06;
	return vec2(uv.x + warpX * 0.25 + shear, uv.y + warpY * 0.18 + compress);
}

float layerBoundary(float x, float baseY, float idx, float t) {
	float h1 = hash11(idx * 7.13);
	float h2 = hash11(idx * 13.37);
	float h3 = hash11(idx * 23.71);
	float freq1 = 1.5 + h1 * 2.5;
	float freq2 = 3.0 + h2 * 3.0;
	float amp1 = 0.04 + h1 * 0.06;
	float amp2 = 0.015 + h2 * 0.025;
	float phase1 = t * (0.1 + h3 * 0.15);
	float phase2 = t * (0.08 + h1 * 0.12);
	float fold = amp1 * sin(x * freq1 + phase1 + h2 * 6.28);
	fold += amp2 * sin(x * freq2 + phase2 + h3 * 6.28);
	fold += 0.02 * vnoise(vec2(x * 4.0 + h1 * 100.0, t * 0.2 + idx));
	return baseY + fold;
}

vec3 stratumColor(float idx) {
	vec3 colors[7];
	colors[0] = vec3(145.0, 105.0, 60.0) / 255.0;
	colors[1] = vec3(190.0, 155.0, 105.0) / 255.0;
	colors[2] = vec3(215.0, 195.0, 155.0) / 255.0;
	colors[3] = vec3(225.0, 205.0, 165.0) / 255.0;
	colors[4] = vec3(115.0, 85.0, 55.0) / 255.0;
	colors[5] = vec3(165.0, 120.0, 75.0) / 255.0;
	colors[6] = vec3(230.0, 218.0, 190.0) / 255.0;
	int pick = int(min(floor(hash11(idx * 17.31 + 3.7) * 7.0), 6.0));
	return colors[pick] + (hash11(idx * 31.17) - 0.5) * 0.06;
}

float grainTexture(vec2 uv, float idx) {
	float angle = hash11(idx * 41.93) * 3.14 * 0.3;
	float ca = cos(angle);
	float sa = sin(angle);
	vec2 fiberUv = vec2(uv.x * ca - uv.y * sa, uv.x * sa + uv.y * ca);
	float along = vnoise(vec2(fiberUv.x * 120.0, fiberUv.y * 18.0) + idx * 30.0) * 0.08
		+ vnoise(vec2(fiberUv.x * 80.0, fiberUv.y * 12.0) + idx * 50.0 + 100.0) * 0.05;
	float across = vnoise(vec2(fiberUv.x * 15.0, fiberUv.y * 70.0) + idx * 40.0) * 0.03;
	float paper = vnoise(uv * 50.0 + idx * 25.0) * 0.025;
	return along + across + paper - 0.04;
}

void main() {
	vec2 uv = gl_FragCoord.xy / resolution;
	vec2 aspectUv = vec2(uv.x * resolution.x / resolution.y, uv.y);

	float t = time * speed;
	float salt = seed * 31.0;
	vec2 warped = tectonicWarp(aspectUv, t);

	vec2 shift = vec2(0.0);
	if (pointer.x > -1e4) shift = (vec2(pointer.x, resolution.y - pointer.y) / resolution - 0.5) * vec2(-0.12, -0.06);

	float spacing = 1.0 / (layers + 1.0);
	float current = layers;
	float layerPos = 0.5;
	float lower = -0.2;
	for (int i = 0; i < 24; i++) {
		if (float(i) >= layers) break;
		float fi = float(i);
		float depth = fi / layers;
		float upper = layerBoundary(warped.x + shift.x * (0.3 + depth * 1.5), (fi + 1.0) * spacing, fi + salt, t);
		upper += shift.y * (0.1 + depth * 0.4);
		if (warped.y >= lower && warped.y < upper) {
			current = fi;
			layerPos = (warped.y - lower) / max(upper - lower, 0.001);
			break;
		}
		lower = upper;
	}

	vec3 col = stratumColor(current + salt) + grainTexture(warped, current + salt);

	col *= 0.85 + 0.15 * smoothstep(0.0, 0.15, layerPos) * smoothstep(1.0, 0.85, layerPos);
	col *= 0.82 + 0.18 * smoothstep(0.0, 0.08, layerPos);
	col += vec3(0.04, 0.035, 0.025) * smoothstep(0.92, 1.0, layerPos);

	col *= 1.0 - 0.3 * length((uv - 0.5) * 1.5);

	col += vnoise(gl_FragCoord.xy * 0.15) * 0.03;
	col += (hash21(gl_FragCoord.xy + fract(time * 0.1) * 1000.0) - 0.5) * 0.015;

	color = mono(col, tone);
}`

const paintedStrata: Art<PaintedStrataSettings> = {
	name: 'PaintedStrata',
	shader: { vertex: fullscreenVertex, fragment, pointer: 'follow' },
	defaults: { layers: 16, speed: 0.5, seed: 1, appearance: 'light' },
	uniforms: ({ layers, speed, seed, appearance }) => ({
		layers: clamp(Math.round(layers), 1, 24),
		speed,
		seed,
		tone: toneOf(appearance),
	}),
	draw: () => fullscreenTriangle,
}

export { paintedStrata }

export type { PaintedStrataSettings }
