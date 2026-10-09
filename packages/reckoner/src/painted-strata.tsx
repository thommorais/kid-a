import type { ComponentProps, ReactElement } from 'react'
import { type Shader, useShaderCanvas } from './lib/use-shader-canvas'

const vertex = `#version 300 es
void main() {
	vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
	gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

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

float hash11(float p) {
	p = fract(p * 0.1031);
	p *= p + 33.33;
	p *= p + p;
	return fract(p);
}

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
	float v = 0.0;
	float a = 0.5;
	mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
	for (int i = 0; i < 5; i++) {
		v += a * vnoise(p);
		p = rot * p * 2.0 + vec2(100.0);
		a *= 0.5;
	}
	return v;
}

// Tectonic deformation: broad folds from noise, plus compression and shear waves.
vec2 tectonicWarp(vec2 uv, float t) {
	float slow = t * 0.15;
	float warpX = fbm(uv * 1.5 + vec2(slow * 0.7, slow * 0.3)) - 0.5;
	float warpY = fbm(uv * 1.5 + vec2(slow * 0.5 + 50.0, slow * 0.8 + 30.0)) - 0.5;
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

// Earth tones, picked per layer by hash. The art is drawn in grayscale, so these only set the values.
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

// Paper fibers: long stretched noise along a per-layer direction, softer fibers across it.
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

	// The pointer shifts deeper layers further.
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

	// Darker toward the bottom edge of each sheet, a lit rim along its top.
	col *= 0.85 + 0.15 * smoothstep(0.0, 0.15, layerPos) * smoothstep(1.0, 0.85, layerPos);
	col *= 0.82 + 0.18 * smoothstep(0.0, 0.08, layerPos);
	col += vec3(0.04, 0.035, 0.025) * smoothstep(0.92, 1.0, layerPos);

	col *= 1.0 - 0.3 * length((uv - 0.5) * 1.5);

	col += vnoise(gl_FragCoord.xy * 0.15) * 0.03;
	col += (hash21(gl_FragCoord.xy + fract(time * 0.1) * 1000.0) - 0.5) * 0.015;

	float value = clamp(dot(col, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
	value = mix(value, 1.0 - value, tone);
	color = vec4(vec3(value), 1.0);
}`

const shader: Shader = {
	vertex,
	fragment,
	pointer: true,
	draw: gl => gl.drawArrays(gl.TRIANGLES, 0, 3),
}

type PaintedStrataProps = ComponentProps<'canvas'> & {
	readonly layers?: number
	readonly speed?: number
	readonly seed?: number
	readonly appearance?: 'light' | 'dark'
}

const PaintedStrata = ({
	layers = 16,
	speed = 0.5,
	seed = 1,
	appearance = 'light',
	...props
}: PaintedStrataProps): ReactElement => {
	const ref = useShaderCanvas(shader, {
		layers: Math.min(24, Math.max(1, Math.round(layers))),
		speed,
		seed,
		tone: appearance === 'dark' ? 1 : 0,
	})

	return <canvas ref={ref} aria-hidden {...props} />
}

export { PaintedStrata }

export type { PaintedStrataProps }
