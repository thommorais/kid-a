import { SEGMENTS } from '../segments'
import type { WgslShader } from '../shader'
import { clip, program, stroke } from './common'
import { simplexNoise } from './simplex-noise'

const wgsl: WgslShader = program(
	['resolution', 'noise', 'seed', 'time', 'rings', 'tone'],
	`
${clip}
${stroke}
${simplexNoise}
const TAU = 6.2831853;

fn ring(angle: f32, t: f32) -> vec2f {
	let heading = vec2f(cos(angle), sin(angle));
	let at = vec3f(0.9 * heading, 2.8 * t + u.seed * 17.3 + u.time * 0.05);
	let radius = 0.176 + 0.824 * pow(t, 1.37) + u.noise * mix(0.08, 0.18, t) * snoise(at);
	return radius * heading;
}

@vertex
fn vs(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> Stroke {
	let t = f32(instance) / max(1.0, u.rings - 1.0);
	let angle = TAU * f32(vertex / 2u) / ${SEGMENTS}.0;
	let delta = TAU / ${SEGMENTS}.0 * 0.5;
	let tangent = normalize(ring(angle + delta, t) - ring(angle - delta, t));
	let across = f32(vertex % 2u) * 2.0 - 1.0;
	let scale = 0.4 * min(u.resolution.x, u.resolution.y);
	let pixel = 0.5 * u.resolution + ring(angle, t) * scale + vec2f(-tangent.y, tangent.x) * across;
	return Stroke(clipFromPixels(pixel), across, 0.5, 0.85 * mix(0.15, 1.0, t));
}
`,
)

export { wgsl }
