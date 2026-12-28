import type { WgslShader } from '../shader'

// Keep the buffer packing order and the WGSL declaration together.
const program = (layout: readonly string[], body: string): WgslShader => {
	const fields = layout.map(name => {
		const vector = name === 'resolution' || name === 'pointer' || name === 'grid'
		return `${name}: ${vector ? 'vec2f' : 'f32'},`
	})
	return {
		layout,
		code: `struct Uniforms {
${fields.join('\n')}
}
@group(0) @binding(0) var<uniform> u: Uniforms;

fn ink(alpha: f32) -> vec4f {
	return vec4f(vec3f(u.tone * alpha), alpha);
}
${body}`,
	}
}

const clip = `
fn clipFromPixels(pixel: vec2f) -> vec4f {
	return vec4f((pixel / u.resolution * 2.0 - 1.0) * vec2f(1.0, -1.0), 0.0, 1.0);
}

fn corner(vertex: u32) -> vec2f {
	return vec2f(f32(vertex / 2u), f32(vertex % 2u)) * 2.0 - 1.0;
}
`

const fullscreen = `
@vertex
fn vs(@builtin(vertex_index) vertex: u32) -> @builtin(position) vec4f {
	let p = vec2f(f32((vertex << 1u) & 2u), f32(vertex & 2u));
	return vec4f(p * 2.0 - 1.0, 0.0, 1.0);
}
`

const hash11 = `
fn hash11(n: f32) -> f32 {
	var p = fract(n * 0.1031);
	p *= p + 33.33;
	p *= p + p;
	return fract(p);
}
`

const grid = `
fn hash21(p: vec2f) -> f32 {
	var v = fract(p.xyx * 0.1031);
	v += dot(v, v.yzx + 33.33);
	return fract((v.x + v.y) * v.z);
}

fn gridSide() -> f32 {
	let size = u.resolution / u.grid;
	return max(1.0, floor(min(size.x, size.y)));
}

fn gridOrigin(side: f32) -> vec2f {
	return floor(0.5 * (u.resolution - u.grid * side));
}
`

const stroke = `
struct Stroke {
	@builtin(position) position: vec4f,
	@location(0) across: f32,
	@location(1) halfWidth: f32,
	@location(2) fade: f32,
}

@fragment
fn fs(input: Stroke) -> @location(0) vec4f {
	let cover = clamp((input.halfWidth - abs(input.across)) * 1.6 + 0.5, 0.0, 1.0);
	return ink(input.fade * cover);
}
`

const gridStroke: string = `
${clip}
${grid}
${stroke}
const PI = 3.14159265359;

fn cellOf(instance: u32) -> vec2f {
	let id = f32(instance);
	return vec2f(id % u.grid.x, floor(id / u.grid.x));
}

fn line(vertex: u32, center: vec2f, angle: f32, extent: f32, halfWidth: f32) -> Stroke {
	let along = vec2f(cos(angle), sin(angle));
	let c = corner(vertex);
	let across = c.y * (halfWidth + 0.5);
	let pixel = center + along * c.x * extent + vec2f(-along.y, along.x) * across;
	return Stroke(clipFromPixels(pixel), across, halfWidth, 1.0);
}
`

export { clip, fullscreen, grid, gridStroke, hash11, program, stroke }
