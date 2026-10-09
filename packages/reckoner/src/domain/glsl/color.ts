const ink = `
vec4 ink(float cover, float tone) {
	return vec4(vec3(tone * cover), cover);
}
`

const mono = `
vec4 mono(vec3 color, float tone) {
	float value = clamp(dot(color, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
	return vec4(vec3(mix(value, 1.0 - value, tone)), 1.0);
}
`

const strokeCover = `
float strokeCover(float across, float halfWidth) {
	return clamp((halfWidth - abs(across)) * 1.6 + 0.5, 0.0, 1.0);
}
`

export { ink, mono, strokeCover }
