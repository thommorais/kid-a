const clip = `
vec4 clipFromPixels(vec2 position, vec2 resolution) {
	return vec4((position / resolution * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}
`

export { clip }
