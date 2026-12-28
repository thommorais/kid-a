import type { WgslShader } from '../shader'
import { fullscreen, program } from './common'
import { simplexNoise } from './simplex-noise'

const wgsl: WgslShader = program(
	['resolution', 'pointer', 'time', 'seed', 'levels', 'scale', 'tone'],
	`
${fullscreen}
${simplexNoise}
fn terrain(at: vec3f) -> f32 {
	var sum = 0.0;
	var amplitude = 1.0;
	var total = 0.0;
	for (var octave = 0; octave < 4; octave++) {
		sum += amplitude * snoise(vec3f(at.xy * exp2(f32(octave)), at.z));
		total += amplitude;
		amplitude *= 0.5;
	}
	return sum / total;
}

@fragment
fn fs(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
	let extent = min(u.resolution.x, u.resolution.y);
	let at = vec3f(pixel.xy / extent * 2.7 * u.scale + u.seed * 13.1, u.time * 0.15 + u.seed * 7.3);
	let lift = max(0.0, 1.0 - length(pixel.xy - u.pointer) / (0.2 * extent));
	let height = 0.5 + 0.9 * terrain(at) + 0.3 * lift * lift;
	let v = height * (u.levels + 1.0);
	let level = floor(v + 0.5);
	let lineDistance = abs(v - level) / max(fwidth(v), 1e-4);
	let major = (level - 1.0) % 5.0 == 0.0;
	var cover = clamp(select(0.5, 0.8, major) - lineDistance + 0.5, 0.0, 1.0);
	cover *= step(1.0, level) * step(level, u.levels);
	let middle = 1.0 - abs(level / (u.levels + 1.0) - 0.5) * 2.0;
	return ink(cover * (0.3 + 0.7 * middle) * select(0.7, 1.0, major));
}
`,
)

export { wgsl }
