import { hash } from './hash'

const valueNoise: string = `
${hash}

float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(
		mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
		mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
		f.y
	);
}

float fbm(vec2 p, int octaves) {
	float sum = 0.0;
	float amplitude = 0.5;
	mat2 turn = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
	for (int i = 0; i < octaves; i++) {
		sum += amplitude * vnoise(p);
		p = turn * p * 2.0 + vec2(100.0);
		amplitude *= 0.5;
	}
	return sum;
}
`

export { valueNoise }
