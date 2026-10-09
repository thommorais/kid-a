import type { ComponentProps, ReactElement } from 'react'
import { type Shader, useShaderCanvas } from './lib/use-shader-canvas'

const vertex = `#version 300 es
void main() {
	vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
	gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 grid;
uniform float chaos;
uniform float seed;
uniform float time;
uniform float tone;
out vec4 color;

float hash(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx + seed * 0.1031) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

void main() {
	float side = max(1.0, floor(min(resolution.x / grid.x, resolution.y / grid.y)));
	vec2 origin = floor(0.5 * (resolution - grid * side));
	vec2 p = (vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) - origin) / side;
	float inside = step(0.0, p.x) * step(0.0, p.y) * step(p.x, grid.x - 0.001) * step(p.y, grid.y - 0.001);
	vec2 id = floor(p);
	vec2 uv = fract(p);

	float depth = id.y / grid.y;
	float disorder = smoothstep(1.0 - chaos, 1.0, depth + 0.1 * sin(time * 0.25 + id.x * 0.11));

	float px = mod(id.x, 2.0);
	float py = mod(id.y, 2.0);
	float ordered = py < 0.5 ? (px < 0.5 ? 3.0 : 0.0) : (px < 0.5 ? 2.0 : 1.0);
	float epoch = floor(time * 0.5 + hash(id + 7.0) * 4.0);
	float random = floor(hash(id + epoch * 13.7 + 3.0) * 4.0);
	float corner = hash(id) < disorder ? random : ordered;

	vec2 q = uv;
	if (corner == 1.0 || corner == 2.0) q.x = 1.0 - q.x;
	if (corner == 2.0 || corner == 3.0) q.y = 1.0 - q.y;

	float edge = q.x + q.y - 1.0;
	float aa = 0.75 / side;
	float cover = inside * (1.0 - smoothstep(-aa, aa, edge));
	color = vec4(vec3(tone * cover), cover);
}`

const shader: Shader = {
	vertex,
	fragment,
	draw: gl => gl.drawArrays(gl.TRIANGLES, 0, 3),
}

type TrianglesProps = ComponentProps<'canvas'> & {
	readonly columns?: number
	readonly rows?: number
	readonly chaos?: number
	readonly seed?: number
	readonly appearance?: 'light' | 'dark'
}

const Triangles = ({
	columns = 80,
	rows = 50,
	chaos = 0.65,
	seed = 1,
	appearance = 'light',
	...props
}: TrianglesProps): ReactElement => {
	const ref = useShaderCanvas(shader, {
		grid: [Math.max(1, Math.round(columns)), Math.max(1, Math.round(rows))],
		chaos,
		seed,
		tone: appearance === 'dark' ? 1 : 0,
	})

	return <canvas ref={ref} aria-hidden {...props} />
}

export { Triangles }

export type { TrianglesProps }
