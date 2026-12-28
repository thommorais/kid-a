import type { WgslShader } from '../shader'
import { fullscreen, grid, program } from './common'

const wgsl: WgslShader = program(
	['resolution', 'grid', 'chaos', 'seed', 'time', 'tone'],
	`
${fullscreen}
${grid}
fn cellHash(p: vec2f) -> f32 {
	return hash21(p + u.seed * 0.1031);
}

@fragment
fn fs(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
	let side = gridSide();
	let p = (pixel.xy - gridOrigin(side)) / side;
	if (any(p < vec2f(0.0)) || any(p > u.grid - 0.001)) { return vec4f(0.0); }
	let id = floor(p);
	let depth = id.y / u.grid.y;
	let disorder = smoothstep(1.0 - max(u.chaos, 0.00001), 1.0, depth + 0.1 * sin(u.time * 0.25 + id.x * 0.11));
	let even = (id % vec2f(2.0)) < vec2f(0.5);
	let ordered = select(select(1.0, 2.0, even.x), select(0.0, 3.0, even.x), even.y);
	let epoch = floor(u.time * 0.5 + cellHash(id + 7.0) * 4.0);
	let random = floor(cellHash(id + epoch * 13.7 + 3.0) * 4.0);
	let rotation = select(ordered, random, cellHash(id) < disorder);
	var q = fract(p);
	if (rotation == 1.0 || rotation == 2.0) { q.x = 1.0 - q.x; }
	if (rotation == 2.0 || rotation == 3.0) { q.y = 1.0 - q.y; }
	let aa = 0.75 / side;
	return ink(1.0 - smoothstep(-aa, aa, q.x + q.y - 1.0));
}
`,
)

export { wgsl }
