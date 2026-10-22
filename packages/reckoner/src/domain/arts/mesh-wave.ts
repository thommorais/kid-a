import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink } from '../glsl/color'
import { atLeast, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type MeshWaveSettings = {
	readonly columns: number
	readonly rows: number
	readonly amplitude: number
	readonly speed: number
	readonly pointSize: number
	readonly connections: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 grid;
uniform float time;
uniform float amplitude;
uniform float speed;
uniform float pointSize;
uniform float connections;
out vec2 local;
out float radius;
out float fade;
flat out highp int dotShape;
${clip}

vec3 node(vec2 cell) {
	vec2 uv = cell / max(grid - 1.0, vec2(1.0));
	vec2 plane = (uv - 0.5) * vec2(3.0 * resolution.x / resolution.y, 3.0);
	float phase = time * speed;
	float height = amplitude * 0.1 * (cos(plane.x * 4.0 + phase) + sin(plane.y * 4.0 + phase));
	float depth = 3.5 + plane.y * 0.85 + height * 0.52;
	float perspective = 3.5 / depth;
	vec2 screen = resolution * 0.5 + vec2(plane.x, plane.y * 0.52 - height * 0.85) * perspective * resolution.y * 0.36;
	return vec3(screen, perspective);
}

void main() {
	float id = float(gl_InstanceID);
	float horizontal = (grid.x - 1.0) * grid.y;
	float vertical = grid.x * (grid.y - 1.0);
	vec2 cell;
	vec2 stride = vec2(0.0);
	dotShape = 0;
	if (id < horizontal) {
		cell = vec2(mod(id, grid.x - 1.0), floor(id / (grid.x - 1.0)));
		stride.x = 1.0;
	} else if (id < horizontal + vertical) {
		float index = id - horizontal;
		cell = vec2(mod(index, grid.x), floor(index / grid.x));
		stride.y = 1.0;
	} else {
		float index = id - horizontal - vertical;
		cell = vec2(mod(index, grid.x), floor(index / grid.x));
		dotShape = 1;
	}
	vec3 from = node(cell);
	vec3 to = node(cell + stride);
	vec2 corner = vec2(float(gl_VertexID / 2), float(gl_VertexID % 2)) * 2.0 - 1.0;
	float scale = resolution.y / 800.0;
	vec2 position;
	float depth = cell.y / max(1.0, grid.y - 1.0);
	fade = mix(1.0, 0.18, depth);
	if (dotShape == 1) {
		radius = pointSize * 0.5 * scale * from.z;
		local = corner * (radius + 1.0);
		position = from.xy + local;
		fade *= min(1.0, radius);
	} else {
		vec2 delta = to.xy - from.xy;
		vec2 normal = vec2(-delta.y, delta.x) / max(length(delta), 0.0001);
		radius = 0.45 * scale * (from.z + to.z) * 0.5;
		local = vec2(0.0, corner.y * (radius + 1.0));
		position = mix(from.xy, to.xy, corner.x * 0.5 + 0.5) + normal * local.y;
		fade *= connections;
	}
	gl_Position = clipFromPixels(position, resolution);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in vec2 local;
in float radius;
in float fade;
flat in highp int dotShape;
out vec4 color;
${ink}
void main() {
	float distance = dotShape == 1 ? length(local) : abs(local.y);
	float cover = clamp(radius - distance + 0.5, 0.0, 1.0);
	color = ink(cover * fade, tone);
}`

const meshWave: Art<MeshWaveSettings> = {
	name: 'MeshWave',
	shader: { vertex, fragment, blend: true, frameRate: Infinity },
	defaults: { columns: 64, rows: 48, amplitude: 1, speed: 1, pointSize: 2.5, connections: 0.3, appearance: 'light' },
	uniforms: ({ columns, rows, amplitude, speed, pointSize, connections, appearance }) => ({
		grid: gridOf(columns, rows),
		amplitude: atLeast(amplitude, 0),
		speed,
		pointSize: atLeast(pointSize, 0),
		connections: unit(connections),
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows }) => {
		const [c, r] = gridOf(columns, rows)
		return { primitive: 'triangle-strip', vertices: 4, instances: c * r + (c - 1) * r + c * (r - 1) }
	},
}

export { meshWave }

export type { MeshWaveSettings }
