import type { WgslShader } from '../shader'
import { clip, hash11, program } from './common'

const wgsl: WgslShader = program(
	[
		'resolution',
		'pointer',
		'time',
		'seed',
		'eccentricity',
		'alignment',
		'gaps',
		'thickness',
		'aperture',
		'speed',
		'tone',
	],
	`
${clip}
${hash11}
const TAU = 6.2831853;

struct Vertex {
	@builtin(position) position: vec4f,
	@location(0) local: vec2f,
	@location(1) fade: f32,
	@location(2) blur: f32,
}

const RATE = 0.25;
const CAMERA = 1.9;
const PLANET_AXIS = 1.0;
const RESONANCES = array(0.4807, 0.5429, 0.63);

fn meanMotion(axis: f32) -> f32 {
	return RATE * u.speed * pow(axis, -1.5);
}

fn eccentricAnomaly(mean: f32, e: f32) -> f32 {
	var anomaly = mean;
	for (var i = 0; i < 6; i++) {
		anomaly -= (anomaly - e * sin(anomaly) - mean) / (1.0 - e * cos(anomaly));
	}
	return anomaly;
}

fn orbit(axis: f32, e: f32, periapsis: f32, phase: f32, tilt: f32) -> vec3f {
	let anomaly = eccentricAnomaly(phase + meanMotion(axis) * u.time, e);
	let plane = vec2f(axis * (cos(anomaly) - e), axis * sqrt(1.0 - e * e) * sin(anomaly));
	let turned = vec2f(plane.x * cos(periapsis) - plane.y * sin(periapsis), plane.x * sin(periapsis) + plane.y * cos(periapsis));
	return vec3f(turned.x, turned.y * cos(tilt), turned.y * sin(tilt));
}

fn carveGaps(axis: f32) -> f32 {
	var shifted = axis;
	for (var k = 0; k < 3; k++) {
		let offset = axis - RESONANCES[k];
		let push = 0.05 * u.gaps * exp(-offset * offset / 0.0004);
		shifted += select(-1.0, 1.0, offset >= 0.0) * push;
	}
	return shifted;
}

@vertex
fn vs(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> Vertex {
	let id = f32(instance);
	var body = 1.0;
	var position = vec3f(0.0);
	var lift = 0.0;

	if (id < 1.0) {
		body = 4.0;
	} else if (id < 2.0) {
		body = 3.0;
		position = orbit(PLANET_AXIS, 0.06, 0.0, 1.2, 0.0);
	} else {
		let n = id - 2.0;
		let h1 = hash11(n * 1.31 + u.seed * 7.1);
		let h2 = hash11(n * 2.17 + u.seed * 3.7 + 1.0);
		let h3 = hash11(n * 3.49 + u.seed * 5.3 + 2.0);
		let h4 = hash11(n * 4.73 + u.seed * 2.9 + 3.0);
		let h5 = hash11(n * 5.91 + u.seed * 6.1 + 4.0);
		let h6 = hash11(n * 6.37 + u.seed * 8.3 + 6.0);
		let axis = carveGaps(mix(0.3, 0.82, pow(h1, 0.7)));
		let e = u.eccentricity * h2 * h2;
		let scattered = TAU * h3;
		let ordered = 3.0 * log(axis) + u.seed + (h3 - 0.5) * 0.5;
		let periapsis = mix(scattered, ordered, u.alignment);
		let tilt = (h5 - 0.5) * 2.0 * u.thickness;
		position = orbit(axis, e, periapsis, TAU * h4, tilt);
		position.z += (h6 - 0.5) * u.thickness * 0.5 * axis;
		lift = 0.65 + 0.35 * hash11(n * 7.13 + u.seed * 1.9 + 5.0);
	}

	let yaw = u.pointer.x * 1.2;
	let pitch = 0.7 + u.pointer.y * 0.6;
	var q = vec3f(position.x * cos(yaw) - position.y * sin(yaw), position.x * sin(yaw) + position.y * cos(yaw), position.z);
	q = vec3f(q.x, q.y * cos(pitch) - q.z * sin(pitch), q.y * sin(pitch) + q.z * cos(pitch));

	let perspective = CAMERA / (CAMERA + q.y);
	let near = clamp(0.5 - q.y / 1.4, 0.0, 1.0);
	let extent = min(u.resolution.x, u.resolution.y);
	let screen = 0.5 * u.resolution + vec2f(q.x, -q.z) * perspective * 0.42 * extent - vec2f(0.0, 0.08 * extent);

	let spread = 1.6 * u.aperture * abs(q.y);
	let blur = clamp(spread, 0.0, 1.0);
	let fade = select(mix(0.4, 1.0, near) * lift, 1.0, body > 1.5) / (1.0 + spread);
	let size = max(1.5, extent * 0.0036) * mix(0.6, 1.5, near) * select(0.5, body, body > 1.5) * (1.0 + 2.0 * spread);
	let local = corner(vertex);
	return Vertex(clipFromPixels(screen + local * size * 0.5), local, fade, blur);
}

@fragment
fn fs(input: Vertex) -> @location(0) vec4f {
	return ink(input.fade * (1.0 - smoothstep(mix(0.5, 0.0, input.blur), 1.0, length(input.local))));
}
`,
)

export { wgsl }
