import type { ComponentProps, ReactElement } from 'react'
import { simplexNoise } from './lib/simplex-noise'
import { type Shader, useShaderCanvas } from './lib/use-shader-canvas'

const vertex = `#version 300 es
void main() {
	vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
	gl_Position = vec4(corner, 0.0, 1.0);
}`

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

float fbm(vec3 at) {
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
	float height = 0.5 + 0.9 * fbm(at);

	// The pointer raises a hill under it.
	float lift = max(0.0, 1.0 - length(pixel - pointer) / (0.2 * extent));
	height += 0.3 * lift * lift;

	// An isoline sits wherever the height crosses a whole level; every fifth one is drawn heavier.
	float v = height * (levels + 1.0);
	float level = floor(v + 0.5);
	float lineDistance = abs(v - level) / max(fwidth(v), 1e-4);
	bool major = mod(level - 1.0, 5.0) < 0.5;
	float cover = clamp((major ? 0.8 : 0.5) - lineDistance + 0.5, 0.0, 1.0);
	cover *= step(1.0, level) * step(level, levels);

	// Lines in the middle of the height range are the strongest.
	float middle = 1.0 - abs(level / (levels + 1.0) - 0.5) * 2.0;
	float alpha = cover * (0.3 + 0.7 * middle) * (major ? 1.0 : 0.7);
	color = vec4(vec3(tone * alpha), alpha);
}`

const shader: Shader = {
	vertex,
	fragment,
	blend: true,
	pointer: true,
	draw: gl => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4),
}

type TopographicProps = ComponentProps<'canvas'> & {
	readonly levels?: number
	readonly scale?: number
	readonly seed?: number
	readonly appearance?: 'light' | 'dark'
}

const Topographic = ({
	levels = 14,
	scale = 1,
	seed = 1,
	appearance = 'light',
	...props
}: TopographicProps): ReactElement => {
	const ref = useShaderCanvas(shader, {
		levels: Math.max(1, Math.round(levels)),
		scale: Math.max(0.1, scale),
		seed,
		tone: appearance === 'dark' ? 1 : 0,
	})

	return <canvas ref={ref} aria-hidden {...props} />
}

export { Topographic }

export type { TopographicProps }
