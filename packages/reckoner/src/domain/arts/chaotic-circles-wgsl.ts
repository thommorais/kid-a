import type { Art } from '../art'
import { SEGMENTS } from '../segments'
import { countOf, toneOf } from '../settings'
import type { WgslShader } from '../shader'
import type { ChaoticCirclesSettings } from './chaotic-circles'

const code = `
struct Uniforms {
	resolution: vec2f,
	time: f32,
	noise: f32,
	seed: f32,
	tone: f32,
}

@group(0) @binding(0) var<uniform> u: Uniforms;

const TAU = 6.2831853;
const SEGMENTS = ${SEGMENTS}.0;

fn hash(n: f32) -> f32 {
	return fract(sin(n * 127.1 + u.seed * 311.7) * 43758.5453123);
}

@vertex
fn vs(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> @builtin(position) vec4f {
	let id = f32(instance) + 1.0;
	let angle = TAU * f32(vertex) / SEGMENTS;
	let drift = 0.5 + 0.5 * sin(u.time * (vec2f(hash(id * 1.3), hash(id * 2.1)) + 0.2) * 0.5 + TAU * vec2f(hash(id * 3.7), hash(id * 4.9)));
	let offset = (drift - 0.5) * 0.4 * u.noise;
	let direction = select(-1.0, 1.0, hash(id * 7.7) > 0.5);
	let speed = direction * mix(0.1, 0.7, hash(id * 9.1));
	let theta = angle - speed * u.time;
	var wobble = 0.0;
	for (var k = 2; k <= 9; k++) {
		let fk = f32(k);
		let phase = TAU * hash(id * 3.1 + fk) + u.time * (hash(id * 4.3 + fk * 1.9) - 0.5) * 2.4;
		let swell = 0.6 + 0.4 * sin(u.time * (hash(id * 6.7 + fk * 2.3) + 0.2) * 1.2 + TAU * hash(id * 8.9 + fk));
		wobble += swell * sin(fk * theta + phase) / pow(fk, 0.7);
	}
	let base = mix(0.42, 0.72, hash(id * 5.3));
	let radius = base * (1.0 + u.noise * 0.35 * wobble);
	let p = offset + radius * vec2f(cos(angle), sin(angle));
	return vec4f(p * min(u.resolution.x, u.resolution.y) / u.resolution, 0.0, 1.0);
}

@fragment
fn fs(@builtin(position) frag: vec4f) -> @location(0) vec4f {
	let alpha = 0.3 * smoothstep(0.0, 0.75 * u.resolution.y, (u.resolution.y - frag.y) * 0.5);
	return vec4f(vec3f(u.tone * alpha), alpha);
}
`

const shader: WgslShader = {
	code,
	layout: ['resolution', 'time', 'noise', 'seed', 'tone'],
	blend: true,
	antialias: true,
	maxPixelRatio: 1,
	frameRate: Infinity,
}

const chaoticCirclesWgsl: Art<ChaoticCirclesSettings, WgslShader> = {
	name: 'ChaoticCirclesWgsl',
	shader,
	defaults: { circles: 83, noise: 0.205, seed: 1, appearance: 'light' },
	uniforms: ({ noise, seed, appearance }) => ({ noise, seed, tone: toneOf(appearance) }),
	draw: ({ circles }) => ({ primitive: 'line-strip', vertices: SEGMENTS + 1, instances: countOf(circles, 0) }),
}

export { chaoticCirclesWgsl }
