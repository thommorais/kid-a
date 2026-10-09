import type { ComponentProps, ReactElement } from 'react'
import { simplexNoise } from './lib/simplex-noise'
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

${simplexNoise}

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
