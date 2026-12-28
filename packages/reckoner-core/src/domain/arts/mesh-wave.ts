import { wgsl } from '../wgsl/mesh-wave'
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
	readonly pull: number
	readonly radius: number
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
uniform vec2 pointer;
uniform float pull;
uniform float reach;
out vec2 local;
out float radius;
out float fade;
out float softness;
flat out highp int dotShape;
${clip}
${hash}
const vec3 eye = vec3(0.0, 9.0, 26.0);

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

const vec2 tilt = vec2(0.944986, 0.327111);
const float lens = 0.866025;
const vec2 waves[4] = vec2[4](vec2(0.334368, 0.103432), vec2(-0.506280, 0.239333), vec2(0.338668, -0.829530), vec2(0.496936, 1.344717));
const vec3 swells[4] = vec3[4](vec3(0.926013, 0.0, 0.8), vec3(1.171324, 1.7, 0.470588), vec3(1.481621, 3.4, 0.276817), vec3(1.874118, 5.1, 0.162833));

vec2 grip(vec2 spin) {
	vec2 ray = (pointer - resolution * 0.5) / (resolution.y * lens);
	vec3 direction = vec3(ray.x, -ray.y * tilt.x - tilt.y, ray.y * tilt.y - tilt.x);
	if (direction.y > -0.001) return vec2(1e5);
	vec2 ground = (eye + direction * (-eye.y / direction.y)).xz;
	return vec2(ground.x * spin.x - ground.y * spin.y, ground.y * spin.x + ground.x * spin.y);
}

vec3 node(vec2 cell, float phase, vec2 spin, vec2 held) {
	vec2 uv = cell / max(grid - 1.0, vec2(1.0));
	vec2 plane = mat2(0.70710678, 0.70710678, -0.70710678, 0.70710678) * (uv - 0.5) * 60.0;
	float height = 0.0;
	for (int i = 0; i < 4; i++) height += sin(dot(plane, waves[i]) + phase * swells[i].x + swells[i].y) * swells[i].z;
	height *= amplitude;
	vec2 offset = plane - held;
	float spread = max(reach * 60.0, 0.001);
	height += pull * 4.0 * exp(-dot(offset, offset) / (spread * spread));
	vec2 spun = vec2(plane.x * spin.x + plane.y * spin.y, plane.y * spin.x - plane.x * spin.y);
	vec3 view = vec3(spun.x, height, spun.y) - eye;
	float depth = -view.y * tilt.y - view.z * tilt.x;
	float up = view.y * tilt.x - view.z * tilt.y;
	vec2 screen = resolution * 0.5 + vec2(view.x, -up) * resolution.y * lens / max(depth, 0.001);
	return vec3(screen, depth);
}

float visibility(float depth, vec2 uv) {
	vec2 border = mix(vec2(1.0), smoothstep(0.0, 0.08, min(uv, 1.0 - uv)), step(1.5, grid));
	float distance = clamp((depth - 10.0) / 50.0, 0.0, 1.0);
	return mix(1.0, 0.18, distance) * (1.0 - smoothstep(0.6, 1.0, distance)) * border.x * border.y;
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
	float phase = time * speed;
	float turn = phase * 0.05;
	vec2 spin = vec2(cos(turn), sin(turn));
	vec2 held = grip(spin);
	vec3 from = node(cell, phase, spin, held);
	vec3 to = dotShape == 1 ? from : node(cell + stride, phase, spin, held);
	vec2 cells = max(grid - 1.0, vec2(1.0));
	float visible = max(visibility(from.z, cell / cells), visibility(to.z, (cell + stride) / cells));
	if (min(from.z, to.z) < 1.0 || visible < 0.004) {
		fade = 0.0;
		gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
		return;
	}
	vec2 position;
	float along = corner.x * 0.5 + 0.5;
	float depth = dotShape == 1 ? from.z : mix(from.z, to.z, along);
	fade = visibility(depth, (cell + stride * along) / cells);
	float focus = length(eye);
	float perspective = focus / depth;
	float defocus = abs(depth / focus - 1.0) * 2.0;
	float blur = aperture * defocus * defocus * 3.0 * scale;
	softness = 0.5 + blur;
	if (dotShape == 1) {
		float core = pointSize * 0.5 * scale * perspective;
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
	shader: { wgsl, vertex, fragment, blend: true, frameRate: Infinity, pointer: 'hold' },
	defaults: {
		columns: 100,
		rows: 100,
		amplitude: 1,
		speed: 1,
		pointSize: 2.5,
		connections: 0.3,
		aperture: 1,
		particles: 200,
		pull: 1,
		radius: 0.1,
		appearance: 'light',
	},
	uniforms: ({ columns, rows, amplitude, speed, pointSize, connections, aperture, pull, radius, appearance }) => ({
		grid: gridOf(columns, rows),
		amplitude: atLeast(amplitude, 0),
		speed,
		pointSize: atLeast(pointSize, 0),
		connections: unit(connections),
		aperture: atLeast(aperture, 0),
		pull: unit(pull),
		reach: atLeast(radius, 0),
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
