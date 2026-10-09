import type { ComponentProps, ReactElement } from 'react'
import { type Shader, useShaderCanvas } from './lib/use-shader-canvas'

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform vec2 pointer;
uniform float radius;
uniform float pull;
uniform float scatter;
uniform float seed;
out float across;
out float halfWidth;

const float PI = 3.14159265;

float hash(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx + seed * 0.1031) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

void main() {
	float side = max(1.0, floor(min(resolution.x / grid.x, resolution.y / grid.y)));
	vec2 origin = floor(0.5 * (resolution - grid * side));

	vec2 cell = vec2(mod(float(gl_InstanceID), grid.x), floor(float(gl_InstanceID) / grid.x));
	vec2 center = origin + (cell + 0.5) * side;

	float field = sin(cell.x * 0.35 + cell.y * 0.13 + seed * 1.7)
		+ sin(cell.x * 0.09 - cell.y * 0.29 + seed * 4.1)
		+ 0.7 * sin((cell.x + cell.y) * 0.25 + seed * 2.9)
		+ 0.5 * sin(cell.x * 0.6 - cell.y * 0.45 + seed * 5.3);
	float angle = field * 1.2 + (hash(cell) - 0.5) * PI * scatter;

	vec2 toward = pointer - center;
	float weight = pull * (1.0 - smoothstep(0.0, radius * side, length(toward)));
	float turn = mod(atan(toward.y, toward.x) - angle + 0.5 * PI, PI) - 0.5 * PI;
	angle += turn * weight;
	center += normalize(toward + 1e-4) * weight * side * 0.3;

	vec2 along = vec2(cos(angle), sin(angle));
	halfWidth = max(0.5, side * 0.025);
	float end = float(gl_VertexID / 2) * 2.0 - 1.0;
	across = (float(gl_VertexID % 2) * 2.0 - 1.0) * (halfWidth + 0.5);

	vec2 position = center + along * end * side * 0.36 + vec2(-along.y, along.x) * across;
	gl_Position = vec4((position / resolution * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in float across;
in float halfWidth;
out vec4 color;
void main() {
	float cover = clamp((halfWidth - abs(across)) * 1.6 + 0.5, 0.0, 1.0);
	color = vec4(vec3(tone * cover), cover);
}`

const shader: Shader = {
	vertex,
	fragment,
	blend: true,
	pointer: true,
	holdPointer: true,
	animated: false,
	draw: (gl, { grid }) => {
		const [columns, rows] = grid as readonly [number, number]
		gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, columns * rows)
	},
}

type SticksProps = ComponentProps<'canvas'> & {
	readonly columns?: number
	readonly rows?: number
	readonly radius?: number
	readonly pull?: number
	readonly scatter?: number
	readonly seed?: number
	readonly appearance?: 'light' | 'dark'
}

const Sticks = ({
	columns = 33,
	rows = 33,
	radius = 6,
	pull = 1,
	scatter = 0.5,
	seed = 1,
	appearance = 'light',
	...props
}: SticksProps): ReactElement => {
	const ref = useShaderCanvas(shader, {
		grid: [Math.max(1, Math.round(columns)), Math.max(1, Math.round(rows))],
		radius,
		pull: Math.min(1, Math.max(0, pull)),
		scatter: Math.min(1, Math.max(0, scatter)),
		seed,
		tone: appearance === 'dark' ? 1 : 0,
	})

	return <canvas ref={ref} aria-hidden {...props} />
}

export { Sticks }

export type { SticksProps }
