import type { WgslShader } from '../shader'
import { gridStroke, program } from './common'

const wgsl: WgslShader = program(
	['resolution', 'grid', 'interruptions', 'tilt', 'length', 'seed', 'tone'],
	`
${gridStroke}
@vertex
fn vs(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> Stroke {
	let side = gridSide();
	let cell = cellOf(instance);
	if (hash21(cell + u.seed * 0.1031) <= u.interruptions) {
		return Stroke(vec4f(2.0, 2.0, 2.0, 1.0), 0.0, 0.0, 0.0);
	}
	var center = gridOrigin(side) + (cell + 0.5) * side;
	let spread = u.tilt * mix(0.06, 1.0, smoothstep(0.0, 0.5, cell.y / max(1.0, u.grid.y - 1.0)));
	let angle = (hash21(cell.yx + u.seed * 0.3719 + 17.0) - 0.5) * PI * spread;
	center.x += (hash21(cell + u.seed * 0.7 + 3.0) - 0.5) * side;
	return line(vertex, center, angle, side * 0.5 * u.length, max(0.5, side * 0.02));
}
`,
)

export { wgsl }
