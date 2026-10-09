import type { ComponentProps, ReactElement } from 'react'
import { type Shader, useShaderCanvas } from './lib/use-shader-canvas'

const SEGMENTS = 256

const vertex = `#version 300 es
uniform vec2 resolution;
uniform float noise;
uniform float seed;
uniform float time;
uniform float rings;
out float across;
out float halfWidth;
out float fade;

const float TAU = 6.2831853;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }

// Ashima Arts / Stefan Gustavson 3D simplex noise, output in -1..1.
float snoise(vec3 v) {
	const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
	const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
	vec3 i = floor(v + dot(v, C.yyy));
	vec3 x0 = v - i + dot(i, C.xxx);
	vec3 g = step(x0.yzx, x0.xyz);
	vec3 l = 1.0 - g;
	vec3 i1 = min(g.xyz, l.zxy);
	vec3 i2 = max(g.xyz, l.zxy);
	vec3 x1 = x0 - i1 + C.xxx;
	vec3 x2 = x0 - i2 + C.yyy;
	vec3 x3 = x0 - D.yyy;
	i = mod289(i);
	vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
	vec3 ns = 0.142857142857 * D.wyz - D.xzx;
	vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
	vec4 x_ = floor(j * ns.z);
	vec4 y_ = floor(j - 7.0 * x_);
	vec4 x = x_ * ns.x + ns.yyyy;
	vec4 y = y_ * ns.x + ns.yyyy;
	vec4 h = 1.0 - abs(x) - abs(y);
	vec4 b0 = vec4(x.xy, y.xy);
	vec4 b1 = vec4(x.zw, y.zw);
	vec4 s0 = floor(b0) * 2.0 + 1.0;
	vec4 s1 = floor(b1) * 2.0 + 1.0;
	vec4 sh = -step(h, vec4(0.0));
	vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
	vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
	vec3 p0 = vec3(a0.xy, h.x);
	vec3 p1 = vec3(a0.zw, h.y);
	vec3 p2 = vec3(a1.xy, h.z);
	vec3 p3 = vec3(a1.zw, h.w);
	vec4 norm = 1.79284291400159 - 0.85373472095314 * vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3));
	p0 *= norm.x;
	p1 *= norm.y;
	p2 *= norm.z;
	p3 *= norm.w;
	vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
	m = m * m;
	return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// Rings are sampled from one 3D noise field: the angle walks a circle in xy and the ring index
// walks z, so neighbouring rings share a shape and it drifts steadily from the first to the last.
vec2 ring(float angle, float t) {
	vec3 at = vec3(0.9 * vec2(cos(angle), sin(angle)), 2.8 * t + seed * 17.3 + time * 0.05);
	float radius = 0.176 + 0.824 * pow(t, 1.37) + noise * mix(0.08, 0.18, t) * snoise(at);
	return radius * vec2(cos(angle), sin(angle));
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
	gl_Position = vec4((position / resolution * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in float across;
in float halfWidth;
in float fade;
out vec4 color;
void main() {
	float cover = 0.85 * fade * clamp((halfWidth - abs(across)) * 1.6 + 0.5, 0.0, 1.0);
	color = vec4(vec3(tone * cover), cover);
}`

const shader: Shader = {
	vertex,
	fragment,
	blend: true,
	draw: (gl, { rings }) => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEGMENTS + 1) * 2, rings as number),
}

type NoiseCircleProps = ComponentProps<'canvas'> & {
	readonly rings?: number
	readonly noise?: number
	readonly seed?: number
	readonly appearance?: 'light' | 'dark'
}

const NoiseCircle = ({
	rings = 32,
	noise = 1,
	seed = 1,
	appearance = 'light',
	...props
}: NoiseCircleProps): ReactElement => {
	const ref = useShaderCanvas(shader, {
		rings: Math.max(1, Math.round(rings)),
		noise,
		seed,
		tone: appearance === 'dark' ? 1 : 0,
	})

	return <canvas ref={ref} aria-hidden {...props} />
}

export { NoiseCircle }

export type { NoiseCircleProps }
