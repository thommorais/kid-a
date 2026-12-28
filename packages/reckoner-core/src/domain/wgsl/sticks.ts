import type { WgslShader } from '../shader'
import { gridStroke, program } from './common'

const wgsl: WgslShader = program(
	['resolution', 'grid', 'pointer', 'radius', 'pull', 'scatter', 'seed', 'tone'],
	`
${gridStroke}
@vertex
fn vs(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> Stroke {
	let side = gridSide();
	let cell = cellOf(instance);
	var center = gridOrigin(side) + (cell + 0.5) * side;
	let field = sin(cell.x * 0.35 + cell.y * 0.13 + u.seed * 1.7)
		+ sin(cell.x * 0.09 - cell.y * 0.29 + u.seed * 4.1)
		+ 0.7 * sin((cell.x + cell.y) * 0.25 + u.seed * 2.9)
		+ 0.5 * sin(cell.x * 0.6 - cell.y * 0.45 + u.seed * 5.3);
	var angle = field * 1.2 + (hash21(cell + u.seed * 0.1031) - 0.5) * PI * u.scatter;
	let toward = u.pointer - center;
	let weight = u.pull * (1.0 - smoothstep(0.0, max(0.0001, u.radius * side), length(toward)));
	let turn = (fract((atan2(toward.y, toward.x) - angle) / PI + 0.5) - 0.5) * PI;
	angle += turn * weight;
	center += normalize(toward + 1e-4) * weight * side * 0.3;
	return line(vertex, center, angle, side * 0.36, max(0.5, side * 0.025));
}
`,
)

export { wgsl }
