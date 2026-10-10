const grid = `
float gridSide(vec2 resolution, vec2 grid) {
	return max(1.0, floor(min(resolution.x / grid.x, resolution.y / grid.y)));
}

vec2 gridOrigin(vec2 resolution, vec2 grid, float side) {
	return floor(0.5 * (resolution - grid * side));
}

vec2 cellOf(float index, vec2 grid) {
	return vec2(mod(index, grid.x), floor(index / grid.x));
}
`

export { grid }
