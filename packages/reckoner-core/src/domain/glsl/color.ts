const ink = `
vec4 ink(float cover, float tone) {
	return vec4(vec3(tone * cover), cover);
}
`

const strokeCover = `
float strokeCover(float across, float halfWidth) {
	return clamp((halfWidth - abs(across)) * 1.6 + 0.5, 0.0, 1.0);
}
`

export { ink, strokeCover }
