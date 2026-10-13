import { ink, strokeCover } from './color'

const edge: string = `
vec2 squareCorner(float k) {
	return vec2(k == 1.0 || k == 2.0 ? 1.0 : -1.0, k >= 2.0 ? 1.0 : -1.0);
}

vec2 turn(vec2 point, float angle) {
	float c = cos(angle);
	float s = sin(angle);
	return vec2(point.x * c - point.y * s, point.x * s + point.y * c);
}

vec4 edgeVertex(vec2 from, vec2 to, float halfWidth, vec2 resolution, out float across) {
	vec2 along = normalize(to - from + 1e-4);
	across = (float(gl_VertexID % 2) * 2.0 - 1.0) * (halfWidth + 0.5);
	vec2 end = float(gl_VertexID / 2) == 0.0 ? from - along * halfWidth : to + along * halfWidth;
	return clipFromPixels(end + vec2(-along.y, along.x) * across, resolution);
}
`

const edgeFragment: string = `#version 300 es
precision highp float;
uniform float tone;
in float across;
in float halfWidth;
out vec4 color;
${ink}
${strokeCover}
void main() {
	color = ink(strokeCover(across, halfWidth), tone);
}`

const edgeFadeFragment: string = `#version 300 es
precision highp float;
uniform float tone;
in float across;
in float halfWidth;
in float fade;
out vec4 color;
${ink}
${strokeCover}
void main() {
	color = ink(fade * strokeCover(across, halfWidth), tone);
}`

export { edge, edgeFadeFragment, edgeFragment }
