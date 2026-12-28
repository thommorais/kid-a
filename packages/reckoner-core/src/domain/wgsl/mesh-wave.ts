import type { WgslShader } from '../shader'
import { clip, hash11, program } from './common'

const wgsl: WgslShader = program(
	[
		'resolution',
		'grid',
		'time',
		'amplitude',
		'speed',
		'pointSize',
		'connections',
		'aperture',
		'pointer',
		'pull',
		'reach',
		'tone',
	],
	`
${clip}
${hash11}

struct Vertex {
	@builtin(position) position: vec4f,
	@location(0) local: vec2f,
	@location(1) radius: f32,
	@location(2) fade: f32,
	@location(3) softness: f32,
	@location(4) @interpolate(flat) dotShape: u32,
}

const eye = vec3f(0.0, 9.0, 26.0);

fn particle(id: f32, quad: vec2f, scale: f32) -> Vertex {
	let depth = mix(0.8, 7.0, hash11(id * 3.17 + 7.0));
	let perspective = 3.5 / depth;
	let phase = u.time * u.speed;
	let travel = fract(hash11(id * 2.73 + 19.0) - phase * 0.008 * perspective);
	let x = hash11(id * 1.31 + 3.0) + sin(phase * 0.12 + id * 2.1) * 0.018 * perspective;
	let center = vec2f(x, mix(0.2, 1.1, travel)) * u.resolution;
	let defocus = abs(depth - 3.5) / 3.5;
	let blur = u.aperture * defocus * defocus * 18.0 * scale;
	let core = mix(0.8, 2.0, hash11(id * 4.91 + 31.0)) * scale * perspective;
	let radius = core + blur * 0.5;
	let softness = 0.5 + blur * 0.8;
	let local = quad * (radius + softness);
	var fade = mix(0.1, 0.3, hash11(id * 5.37 + 43.0)) / (1.0 + blur * 0.12);
	fade *= smoothstep(0.0, 0.15, travel) * (1.0 - smoothstep(0.85, 1.0, travel));
	return Vertex(clipFromPixels(center + local), local, radius, fade, softness, 1u);
}

const tilt = vec2f(0.944986, 0.327111);
const lens = 0.866025;
const waves = array(vec2f(0.334368, 0.103432), vec2f(-0.506280, 0.239333), vec2f(0.338668, -0.829530), vec2f(0.496936, 1.344717));
const swells = array(vec3f(0.926013, 0.0, 0.8), vec3f(1.171324, 1.7, 0.470588), vec3f(1.481621, 3.4, 0.276817), vec3f(1.874118, 5.1, 0.162833));

fn grip(spin: vec2f) -> vec2f {
	let ray = (u.pointer - u.resolution * 0.5) / (u.resolution.y * lens);
	let direction = vec3f(ray.x, -ray.y * tilt.x - tilt.y, ray.y * tilt.y - tilt.x);
	if (direction.y > -0.001) { return vec2f(1e5); }
	let ground = (eye + direction * (-eye.y / direction.y)).xz;
	return vec2f(ground.x * spin.x - ground.y * spin.y, ground.y * spin.x + ground.x * spin.y);
}

fn node(cell: vec2f, phase: f32, spin: vec2f, held: vec2f) -> vec3f {
	let uv = cell / max(u.grid - 1.0, vec2f(1.0));
	let plane = mat2x2f(0.70710678, 0.70710678, -0.70710678, 0.70710678) * (uv - 0.5) * 60.0;
	var height = 0.0;
	for (var i = 0; i < 4; i++) { height += sin(dot(plane, waves[i]) + phase * swells[i].x + swells[i].y) * swells[i].z; }
	height *= u.amplitude;
	let offset = plane - held;
	let spread = max(u.reach * 60.0, 0.001);
	height += u.pull * 4.0 * exp(-dot(offset, offset) / (spread * spread));
	let spun = vec2f(plane.x * spin.x + plane.y * spin.y, plane.y * spin.x - plane.x * spin.y);
	let view = vec3f(spun.x, height, spun.y) - eye;
	let depth = -view.y * tilt.y - view.z * tilt.x;
	let up = view.y * tilt.x - view.z * tilt.y;
	let screen = u.resolution * 0.5 + vec2f(view.x, -up) * u.resolution.y * lens / max(depth, 0.001);
	return vec3f(screen, depth);
}

fn visibility(depth: f32, uv: vec2f) -> f32 {
	let border = mix(vec2f(1.0), smoothstep(vec2f(0.0), vec2f(0.08), min(uv, 1.0 - uv)), step(vec2f(1.5), u.grid));
	let distance = clamp((depth - 10.0) / 50.0, 0.0, 1.0);
	return mix(1.0, 0.18, distance) * (1.0 - smoothstep(0.6, 1.0, distance)) * border.x * border.y;
}

@vertex
fn vs(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> Vertex {
	let id = f32(instance);
	let horizontal = (u.grid.x - 1.0) * u.grid.y;
	let vertical = u.grid.x * (u.grid.y - 1.0);
	let mesh = horizontal + vertical + u.grid.x * u.grid.y;
	let quad = corner(vertex);
	let scale = u.resolution.y / 800.0;
	if (id >= mesh) {
		return particle(id - mesh, quad, scale);
	}
	var cell: vec2f;
	var stride = vec2f(0.0);
	var dotShape = 0u;
	if (id < horizontal) {
		cell = vec2f(id % (u.grid.x - 1.0), floor(id / (u.grid.x - 1.0)));
		stride.x = 1.0;
	} else if (id < horizontal + vertical) {
		let index = id - horizontal;
		cell = vec2f(index % u.grid.x, floor(index / u.grid.x));
		stride.y = 1.0;
	} else {
		let index = id - horizontal - vertical;
		cell = vec2f(index % u.grid.x, floor(index / u.grid.x));
		dotShape = 1u;
	}
	let phase = u.time * u.speed;
	let turn = phase * 0.05;
	let spin = vec2f(cos(turn), sin(turn));
	let held = grip(spin);
	let start = node(cell, phase, spin, held);
	var to = start;
	if (dotShape == 0u) { to = node(cell + stride, phase, spin, held); }
	let cells = max(u.grid - 1.0, vec2f(1.0));
	let visible = max(visibility(start.z, cell / cells), visibility(to.z, (cell + stride) / cells));
	if (min(start.z, to.z) < 1.0 || visible < 0.004) {
		var hidden: Vertex;
		hidden.position = vec4f(2.0, 2.0, 0.0, 1.0);
		return hidden;
	}
	var position: vec2f;
	var radius: f32;
	var local: vec2f;
	let along = quad.x * 0.5 + 0.5;
	let depth = mix(start.z, to.z, along);
	var fade = visibility(depth, (cell + stride * along) / cells);
	let focus = length(eye);
	let perspective = focus / depth;
	let defocus = abs(depth / focus - 1.0) * 2.0;
	let blur = u.aperture * defocus * defocus * 3.0 * scale;
	let softness = 0.5 + blur;
	if (dotShape == 1u) {
		let core = u.pointSize * 0.5 * scale * perspective;
		radius = core + blur * 0.5;
		local = quad * (radius + softness);
		position = start.xy + local;
		fade *= min(1.0, core) / (1.0 + blur * 0.4);
	} else {
		let delta = to.xy - start.xy;
		let normal = vec2f(-delta.y, delta.x) / max(length(delta), 0.0001);
		radius = 0.45 * scale * perspective;
		local = vec2f(0.0, quad.y * (radius + softness));
		position = mix(start.xy, to.xy, along) + normal * local.y;
		fade *= u.connections / (1.0 + blur);
	}
	return Vertex(clipFromPixels(position), local, radius, fade, softness, dotShape);
}

@fragment
fn fs(input: Vertex) -> @location(0) vec4f {
	let dist = select(abs(input.local.y), length(input.local), input.dotShape == 1u);
	let cover = 1.0 - smoothstep(input.radius - input.softness, input.radius + input.softness, dist);
	let x = input.position.x / u.resolution.x;
	let side = smoothstep(0.0, 0.06, min(x, 1.0 - x));
	return ink(cover * input.fade * side);
}
`,
)

export { wgsl }
