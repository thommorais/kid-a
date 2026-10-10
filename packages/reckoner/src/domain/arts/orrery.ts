import { clamp } from '@journ/fitter-happier/clamp'
import type { Art } from '../art'
import { clip } from '../glsl/clip'
import { ink } from '../glsl/color'
import { hash } from '../glsl/hash'
import { math } from '../glsl/math'
import { atLeast, countOf, toneOf, unit } from '../settings'
import type { Appearance } from '../shader'

type OrrerySettings = {
	readonly particles: number
	readonly eccentricity: number
	readonly alignment: number
	readonly gaps: number
	readonly thickness: number
	readonly aperture: number
	readonly speed: number
	readonly seed: number
	readonly appearance: Appearance
}

const vertex = `#version 300 es
uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;
uniform float seed;
uniform float eccentricity;
uniform float alignment;
uniform float gaps;
uniform float thickness;
uniform float aperture;
uniform float speed;
out float fade;
out float blur;
${math}
${hash}
${clip}

const float RATE = 0.25;
const float CAMERA = 1.9;
const float PLANET_AXIS = 1.0;
const float RESONANCES[3] = float[3](0.4807, 0.5429, 0.63);

float meanMotion(float axis) {
	return RATE * speed * pow(axis, -1.5);
}

float eccentricAnomaly(float mean, float e) {
	float anomaly = mean;
	for (int i = 0; i < 6; i++) {
		anomaly -= (anomaly - e * sin(anomaly) - mean) / (1.0 - e * cos(anomaly));
	}
	return anomaly;
}

vec3 orbit(float axis, float e, float periapsis, float phase, float tilt) {
	float anomaly = eccentricAnomaly(phase + meanMotion(axis) * time, e);
	vec2 plane = vec2(axis * (cos(anomaly) - e), axis * sqrt(1.0 - e * e) * sin(anomaly));
	vec2 turned = vec2(plane.x * cos(periapsis) - plane.y * sin(periapsis), plane.x * sin(periapsis) + plane.y * cos(periapsis));
	return vec3(turned.x, turned.y * cos(tilt), turned.y * sin(tilt));
}

float carveGaps(float axis) {
	float shifted = axis;
	for (int k = 0; k < 3; k++) {
		float offset = axis - RESONANCES[k];
		float push = 0.05 * gaps * exp(-offset * offset / 0.0004);
		shifted += (offset >= 0.0 ? 1.0 : -1.0) * push;
	}
	return shifted;
}

void main() {
	float id = float(gl_VertexID);
	float body = 1.0;
	vec3 position = vec3(0.0);
	float lift = 0.0;

	if (id < 1.0) {
		body = 4.0;
	} else if (id < 2.0) {
		body = 3.0;
		position = orbit(PLANET_AXIS, 0.06, 0.0, 1.2, 0.0);
	} else {
		float n = id - 2.0;
		float h1 = hash11(n * 1.31 + seed * 7.1);
		float h2 = hash11(n * 2.17 + seed * 3.7 + 1.0);
		float h3 = hash11(n * 3.49 + seed * 5.3 + 2.0);
		float h4 = hash11(n * 4.73 + seed * 2.9 + 3.0);
		float h5 = hash11(n * 5.91 + seed * 6.1 + 4.0);
		float h6 = hash11(n * 6.37 + seed * 8.3 + 6.0);
		float axis = carveGaps(mix(0.3, 0.82, pow(h1, 0.7)));
		float e = eccentricity * h2 * h2;
		float scattered = TAU * h3;
		float ordered = 3.0 * log(axis) + seed + (h3 - 0.5) * 0.5;
		float periapsis = mix(scattered, ordered, alignment);
		float tilt = (h5 - 0.5) * 2.0 * thickness;
		position = orbit(axis, e, periapsis, TAU * h4, tilt);
		position.z += (h6 - 0.5) * thickness * 0.5 * axis;
		lift = 0.65 + 0.35 * hash11(n * 7.13 + seed * 1.9 + 5.0);
	}

	float yaw = 0.4 * sin(time * 0.07);
	float pitch = 0.7 + 0.08 * sin(time * 0.05);
	if (pointer.x > -1e4) {
		yaw += (pointer.x / resolution.x - 0.5) * 1.2;
		pitch += (pointer.y / resolution.y - 0.5) * 0.6;
	}
	vec3 q = vec3(position.x * cos(yaw) - position.y * sin(yaw), position.x * sin(yaw) + position.y * cos(yaw), position.z);
	q = vec3(q.x, q.y * cos(pitch) - q.z * sin(pitch), q.y * sin(pitch) + q.z * cos(pitch));

	float perspective = CAMERA / (CAMERA + q.y);
	float near = clamp(0.5 - q.y / 1.4, 0.0, 1.0);
	float extent = min(resolution.x, resolution.y);
	vec2 screen = 0.5 * resolution + vec2(q.x, -q.z) * perspective * 0.42 * extent - vec2(0.0, 0.08 * extent);

	float spread = 1.6 * aperture * abs(q.y);
	blur = clamp(spread, 0.0, 1.0);
	fade = (body > 1.5 ? 1.0 : mix(0.4, 1.0, near) * lift) / (1.0 + spread);
	gl_PointSize = max(1.5, extent * 0.0036) * mix(0.6, 1.5, near) * (body > 1.5 ? body : 0.5) * (1.0 + 2.0 * spread);
	gl_Position = clipFromPixels(screen, resolution);
}`

const fragment = `#version 300 es
precision highp float;
uniform float tone;
in float fade;
in float blur;
out vec4 color;
${ink}
void main() {
	float radial = length(gl_PointCoord - 0.5) * 2.0;
	color = ink(fade * (1.0 - smoothstep(mix(0.5, 0.0, blur), 1.0, radial)), tone);
}`

const orrery: Art<OrrerySettings> = {
	name: 'Orrery',
	shader: { vertex, fragment, blend: true, pointer: 'follow', frameRate: Infinity },
	defaults: {
		particles: 12000,
		eccentricity: 0.25,
		alignment: 0.6,
		gaps: 1,
		thickness: 0.55,
		aperture: 1,
		speed: 1,
		seed: 1,
		appearance: 'light',
	},
	uniforms: ({ eccentricity, alignment, gaps, thickness, aperture, speed, seed, appearance }) => ({
		eccentricity: clamp(eccentricity, 0, 0.8),
		alignment: unit(alignment),
		gaps: unit(gaps),
		thickness: atLeast(thickness, 0),
		aperture: atLeast(aperture, 0),
		speed,
		seed,
		tone: toneOf(appearance),
	}),
	draw: ({ particles }) => ({ primitive: 'points', vertices: countOf(particles, 0) + 2 }),
}

export { orrery }

export type { OrrerySettings }
