import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink } from '../glsl/color'
import { hash } from '../glsl/hash'
import { atLeast, countOf, gridOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type MeshWaveSettings = {
	readonly columns: number
	readonly rows: number
	readonly amplitude: number
	readonly speed: number
	readonly pointSize: number
	readonly connections: number
	readonly aperture: number
	readonly particles: number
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
uniform float aperture;
out vec2 local;
out float radius;
out float fade;
out float softness;
flat out highp int dotShape;
${clip}
${hash}

void particle(float id, vec2 corner, float scale) {
	float depth = mix(0.8, 7.0, hash11(id * 3.17 + 7.0));
	float perspective = 3.5 / depth;
	float phase = time * speed;
	float travel = fract(hash11(id * 2.73 + 19.0) - phase * 0.008 * perspective);
	float x = hash11(id * 1.31 + 3.0) + sin(phase * 0.12 + id * 2.1) * 0.018 * perspective;
	vec2 center = vec2(x, mix(0.2, 1.1, travel)) * resolution;
	float defocus = abs(depth - 3.5) / 3.5;
	float blur = aperture * defocus * defocus * 18.0 * scale;
	float core = mix(0.8, 2.0, hash11(id * 4.91 + 31.0)) * scale * perspective;
	radius = core + blur * 0.5;
	softness = 0.5 + blur * 0.8;
	local = corner * (radius + softness);
	dotShape = 1;
	fade = mix(0.1, 0.3, hash11(id * 5.37 + 43.0)) / (1.0 + blur * 0.12);
	fade *= smoothstep(0.0, 0.15, travel) * (1.0 - smoothstep(0.85, 1.0, travel));
	gl_Position = clipFromPixels(center + local, resolution);
}

vec3 node(vec2 cell) {
	vec2 uv = cell / max(grid - 1.0, vec2(1.0));
	vec2 plane = vec2((uv.x - 0.5) * 3.0 * resolution.x / resolution.y, mix(-2.8, 1.5, uv.y));
	float phase = time * speed;
	float height = amplitude * 0.065 * (cos(plane.x * 4.0 + phase) + sin(plane.y * 1.5 + phase));
	float pitch = 0.24;
	float depth = 3.5 + plane.y * cos(pitch) - height * sin(pitch);
	float perspective = 3.5 / depth;
	vec2 screen = resolution * 0.5 + vec2(plane.x, -plane.y * sin(pitch) - height * cos(pitch)) * perspective * resolution.y * 0.36;
	return vec3(screen, perspective);
}

void main() {
	float id = float(gl_InstanceID);
	float horizontal = (grid.x - 1.0) * grid.y;
	float vertical = grid.x * (grid.y - 1.0);
	float mesh = horizontal + vertical + grid.x * grid.y;
	vec2 corner = vec2(float(gl_VertexID / 2), float(gl_VertexID % 2)) * 2.0 - 1.0;
	float scale = resolution.y / 800.0;
	if (id >= mesh) {
		particle(id - mesh, corner, scale);
		return;
	}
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
	vec2 position;
	float along = corner.x * 0.5 + 0.5;
	vec2 uv = (cell + stride * along) / max(grid - 1.0, vec2(1.0));
	float depth = uv.y;
	float side = grid.x > 1.0 ? smoothstep(0.0, 0.12, min(uv.x, 1.0 - uv.x)) : 1.0;
	fade = mix(1.0, 0.18, depth) * (1.0 - smoothstep(0.6, 1.0, depth)) * side;
	float perspective = dotShape == 1 ? from.z : mix(from.z, to.z, along);
	float defocus = abs(1.0 / perspective - 1.0) * 2.0;
	float blur = aperture * defocus * defocus * 3.0 * scale;
	softness = 0.5 + blur;
	if (dotShape == 1) {
		float core = pointSize * 0.5 * scale * from.z;
		radius = core + blur * 0.5;
		local = corner * (radius + softness);
		position = from.xy + local;
		fade *= min(1.0, core) / (1.0 + blur * 0.4);
	} else {
		vec2 delta = to.xy - from.xy;
		vec2 normal = vec2(-delta.y, delta.x) / max(length(delta), 0.0001);
		radius = 0.45 * scale * perspective;
		local = vec2(0.0, corner.y * (radius + softness));
		position = mix(from.xy, to.xy, along) + normal * local.y;
		fade *= connections / (1.0 + blur);
	}
	gl_Position = clipFromPixels(position, resolution);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
uniform vec2 resolution;
in vec2 local;
in float radius;
in float fade;
in float softness;
flat in highp int dotShape;
out vec4 color;
${ink}
void main() {
	float distance = dotShape == 1 ? length(local) : abs(local.y);
	float cover = 1.0 - smoothstep(radius - softness, radius + softness, distance);
	float x = gl_FragCoord.x / resolution.x;
	float side = smoothstep(0.0, 0.06, min(x, 1.0 - x));
	color = ink(cover * fade * side, tone);
}`

const meshWave: Art<MeshWaveSettings> = {
	name: 'MeshWave',
	shader: { vertex, fragment, blend: true, frameRate: Infinity },
	defaults: {
		columns: 64,
		rows: 48,
		amplitude: 1,
		speed: 1,
		pointSize: 2.5,
		connections: 0.3,
		aperture: 1,
		particles: 64,
		appearance: 'light',
	},
	uniforms: ({ columns, rows, amplitude, speed, pointSize, connections, aperture, appearance }) => ({
		grid: gridOf(columns, rows),
		amplitude: atLeast(amplitude, 0),
		speed,
		pointSize: atLeast(pointSize, 0),
		connections: unit(connections),
		aperture: atLeast(aperture, 0),
		tone: toneOf(appearance),
	}),
	draw: ({ columns, rows, particles }) => {
		const [c, r] = gridOf(columns, rows)
		return {
			primitive: 'triangle-strip',
			vertices: 4,
			instances: c * r + (c - 1) * r + c * (r - 1) + countOf(particles, 0),
		}
	},
}

export { meshWave }

export type { MeshWaveSettings }
