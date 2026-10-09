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
uniform float glitch;
uniform float scanSpeed;
uniform float tone;
out vec4 color;

const float PI = 3.14159265359;

float hash(float n) {
	return fract(sin(n) * 43758.5453123);
}

float hash2(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(
		mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
		mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
		f.y
	);
}

float fbm(vec2 p) {
	float v = 0.0;
	float a = 0.5;
	mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
	for (int i = 0; i < 4; i++) {
		v += a * vnoise(p);
		p = rot * p * 2.0 + vec2(100.0);
		a *= 0.5;
	}
	return v;
}

// Glitches come in bursts: roughly half of every 0.7 second window is calm, the rest is rough,
// and inside a burst the state changes about ten times a second, with sharper spikes on top.
float glitchEnvelope(float t) {
	float gate = step(0.5, hash(floor(t * 1.4) + 3.0));
	float rough = 0.55 + 0.45 * hash(floor(t * 10.0) + 17.0);
	float spike = step(0.82, hash(floor(t * 14.0) + 7.0));
	return clamp(gate * rough + gate * spike * 0.5, 0.0, 1.0);
}

// Hard horizontal tears: whole rows jump sideways by a random amount, at two row heights.
float tear(float y, float t, float intensity) {
	float envelope = glitchEnvelope(t);
	if (envelope < 0.1) return 0.0;

	float tick = floor(t * 10.0);
	float coarse = floor(y * mix(8.0, 20.0, hash(tick + 2.0)) + hash(tick + 5.0) * 9.0);
	float fine = floor(y * 70.0 + hash(tick + 9.0) * 40.0);
	float coarseShift = step(0.7, hash2(vec2(coarse, tick))) * (hash2(vec2(coarse + 5.0, tick)) - 0.5) * 0.5;
	float fineShift = step(0.9, hash2(vec2(fine, tick + 31.0))) * (hash2(vec2(fine + 9.0, tick)) - 0.5) * 0.25;
	return (coarseShift + fineShift) * envelope * intensity;
}

// A short-lived rectangle of static.
float noiseBurst(vec2 uv, float t) {
	float envelope = glitchEnvelope(t + 1.5);
	if (envelope < 0.3) return 0.0;

	float blockT = floor(t * 6.0);
	float bx = hash(blockT * 7.3) * 0.8 - 0.4;
	float by = hash(blockT * 11.7) * 0.8 - 0.4;
	float bw = hash(blockT * 3.1) * 0.3 + 0.05;
	float bh = hash(blockT * 5.9) * 0.1 + 0.02;
	float inBlock = step(bx, uv.x) * step(uv.x, bx + bw) * step(by, uv.y) * step(uv.y, by + bh);
	return inBlock * hash2(floor(uv * 300.0) + blockT * 100.0) * envelope;
}

// Morphing blobs from four layers of noise, shaped hard so the edges read.
float blobs(vec2 p, float slowT) {
	float v = fbm(p * 3.0 + vec2(slowT, slowT * 0.7));
	v += fbm(p * 5.0 - vec2(slowT * 0.5, slowT * 1.2)) * 0.5;
	v += fbm(p * 1.5 + vec2(slowT * 0.3, -slowT * 0.4)) * 0.7;
	v += fbm(p * 10.0 + vec2(slowT * 1.5, -slowT * 0.8)) * 0.15;
	v = smoothstep(0.35, 0.55, v / 2.45);
	return v * v * (3.0 - 2.0 * v);
}

void main() {
	vec2 uv = gl_FragCoord.xy / resolution;
	vec2 centered = (gl_FragCoord.xy - resolution * 0.5) / resolution.y;
	float t = time;

	// The glitch is strongest around the pointer.
	float near = 0.0;
	if (pointer.x > -1e4) {
		vec2 at = vec2(pointer.x, resolution.y - pointer.y) / resolution;
		near = exp(-length(uv - at) * 3.0);
	}

	float envelope = glitchEnvelope(t);
	float tick = floor(t * 10.0);

	float tearOffset = tear(uv.y, t, glitch) * (1.0 + near * 2.0);
	vec2 glitched = uv + vec2(tearOffset, 0.0);

	// Some blocks drop to a coarse mosaic, and some of those flip to their negative.
	vec2 block = floor(uv * vec2(8.0, 5.0) + vec2(hash(tick + 1.0), hash(tick + 4.0)) * 3.0);
	float mosaic = step(0.86, hash2(block + tick * 3.1)) * step(0.3, envelope) * step(0.001, glitch);
	glitched = mix(glitched, (floor(glitched * 24.0) + 0.5) / 24.0, mosaic);
	float negative = mosaic * step(0.5, hash2(block + tick * 7.7));

	// Chromatic aberration: a steady wobble, bursts that follow the glitch envelope, and sharp jumps.
	float chroma = 0.008 + 0.006 * sin(t * 1.2);
	chroma += glitchEnvelope(t) * 0.035 * glitch;
	chroma += step(0.92, hash(floor(t * 5.0))) * 0.05 * glitch;
	chroma *= 1.0 + near * 1.5;

	// While a burst runs the whole picture also jumps to a new spot in the noise on every tick, like dropped frames.
	vec2 jump = (vec2(hash(tick), hash(tick + 3.0)) - 0.5) * 0.8 * step(0.2, envelope) * min(glitch, 1.0);
	vec2 seedShift = vec2(seed * 7.7, seed * 3.1) + jump;
	vec2 uvR = glitched + vec2(-chroma, chroma * 0.5) + seedShift;
	vec2 uvG = glitched + seedShift;
	vec2 uvB = glitched + vec2(chroma, -chroma * 0.5) + seedShift;

	float slowT = t * 0.15;
	float patR = blobs(uvR, slowT);
	float patG = blobs(uvG, slowT);
	float patB = blobs(uvB, slowT);

	// Holographic colour: cyan, magenta, white and yellow trade places over time and across the frame.
	float hueShift = t * 0.2;
	float hue1 = sin(hueShift) * 0.5 + 0.5;
	float hue2 = sin(hueShift + 2.094) * 0.5 + 0.5;
	float hue3 = sin(hueShift + 4.189) * 0.5 + 0.5;
	float spatialHue = sin(centered.x * 4.0 + centered.y * 3.0 + t * 0.3) * 0.5 + 0.5;

	vec3 cyan = vec3(0.0, 1.0, 1.2);
	vec3 magenta = vec3(1.2, 0.1, 0.9);
	vec3 white = vec3(1.2, 1.25, 1.3);
	vec3 yellow = vec3(1.0, 0.95, 0.2);
	vec3 palette = mix(cyan, magenta, hue1 * spatialHue);
	palette = mix(palette, white, hue2 * 0.3);
	palette = mix(palette, yellow, hue3 * spatialHue * 0.4);

	vec3 base = vec3(patR, patG, patB) * palette;
	base += vec3(0.9, 0.95, 1.0) * pow(patR * patG * patB, 1.5) * 1.2;

	// Scanlines: fine ones, scrolling ones at a different speed per channel, broad slow bands, one bright sweep.
	float y = gl_FragCoord.y;
	float fine = pow(sin(y * PI * 0.8) * 0.5 + 0.5, 1.5);
	vec3 scroll = vec3(
		sin((y + t * 60.0 * scanSpeed) * 0.15),
		sin((y + t * 75.0 * scanSpeed) * 0.15),
		sin((y + t * 55.0 * scanSpeed) * 0.15)
	) * 0.5 + 0.5;
	float broad = smoothstep(0.3, 0.7, sin((y + t * 30.0 * scanSpeed) * 0.03) * 0.5 + 0.5);
	base *= mix(vec3(0.45), vec3(1.0), fine) * mix(vec3(0.7), vec3(1.0), scroll) * mix(0.6, 1.0, broad);

	float sweep = mod(t * 40.0 * scanSpeed, resolution.y);
	base += vec3(0.3, 0.8, 1.0) * exp(-abs(y - sweep) * 0.12) * 0.7;

	// Interlace flicker, with the odd line dropping out.
	float interlace = mod(y + floor(t * 30.0), 2.0);
	float dropout = 1.0 - step(0.95, hash(floor(y * 0.5) + floor(t * 20.0) * 100.0)) * 0.5;
	base *= mix(0.78, 1.0, interlace) * dropout;

	base += vec3(0.5, 0.9, 1.0) * noiseBurst(centered, t) * glitch;

	// Glow where a blob edge sits, from the gradient of the base noise.
	vec2 edgeAt = (glitched + seedShift) * 3.0 + vec2(slowT, slowT * 0.7);
	float centerValue = fbm(edgeAt);
	float dx = fbm(edgeAt + vec2(0.015, 0.0));
	float dy = fbm(edgeAt + vec2(0.0, 0.015));
	float edge = smoothstep(0.2, 0.8, length(vec2(dx - centerValue, dy - centerValue)) * 20.0);
	base += mix(vec3(0.2, 0.9, 1.2), vec3(1.2, 0.3, 1.0), spatialHue) * edge * 0.6;

	float shimmer = sin(centered.x * 20.0 + centered.y * 15.0 + t * 2.0) * 0.15 + 0.85;
	shimmer *= sin(centered.x * 8.0 - centered.y * 12.0 + t * 1.3) * 0.1 + 0.9;
	base *= shimmer * (sin(t * 0.4) * 0.15 + 0.85);

	float vignette = 1.0 - smoothstep(0.45, 1.1, length(centered * vec2(1.0, 0.85)));
	base = mix(vec3(0.02, 0.03, 0.06), base, vignette);

	base += (hash2(gl_FragCoord.xy + fract(t * 43.0) * 1000.0) - 0.5) * 0.06;

	base = base / (base + vec3(0.65));
	base = pow(max(base, vec3(0.0)), vec3(0.95));

	float value = clamp(dot(base, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
	value = mix(value, 1.0 - value, negative);
	value = mix(value, 1.0 - value, tone);
	color = vec4(vec3(value), 1.0);
}`

const shader: Shader = {
	vertex,
	fragment,
	pointer: true,
	draw: gl => gl.drawArrays(gl.TRIANGLES, 0, 3),
}

type HologramGlitchProps = ComponentProps<'canvas'> & {
	readonly glitch?: number
	readonly scanSpeed?: number
	readonly seed?: number
	readonly appearance?: 'light' | 'dark'
}

const HologramGlitch = ({
	glitch = 1,
	scanSpeed = 1,
	seed = 1,
	appearance = 'light',
	...props
}: HologramGlitchProps): ReactElement => {
	const ref = useShaderCanvas(shader, {
		glitch: Math.max(0, glitch),
		scanSpeed,
		seed,
		tone: appearance === 'dark' ? 1 : 0,
	})

	return <canvas ref={ref} aria-hidden {...props} />
}

export { HologramGlitch }

export type { HologramGlitchProps }
