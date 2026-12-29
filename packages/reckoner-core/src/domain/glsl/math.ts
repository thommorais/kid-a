const math = `
const float PI = 3.14159265359;
const float TAU = 6.2831853;

vec2 heading(float angle) {
	return vec2(cos(angle), sin(angle));
}
`

export { math }
