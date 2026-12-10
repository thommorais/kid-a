type Range = { min: number; max: number; step: number }
type Track = { start: number; size: number }

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value))

const decimals = (step: number): number => (String(step).split('.')[1] ?? '').length

const snap = (value: number, range: Range): number => {
	const steps = Math.round((value - range.min) / range.step)
	const snapped = range.min + steps * range.step
	return clamp(Number(snapped.toFixed(decimals(range.step))), range.min, range.max)
}

const percentOf = (value: number, min: number, max: number): number =>
	max === min ? 0 : ((value - min) / (max - min)) * 100

const valueAt = (position: number, track: Track, range: Range & { inverted?: boolean }): number => {
	const fraction = clamp(track.size === 0 ? 0 : (position - track.start) / track.size, 0, 1)
	const along = range.inverted ? 1 - fraction : fraction
	return snap(range.min + along * (range.max - range.min), range)
}

const INCREASE = new Set(['ArrowRight', 'ArrowUp', 'PageUp'])
const DECREASE = new Set(['ArrowLeft', 'ArrowDown', 'PageDown'])

const keyStep = (
	value: number,
	key: string,
	range: Range,
	options: { shift?: boolean; dir?: 'ltr' | 'rtl'; inverted?: boolean } = {},
): number | undefined => {
	if (key === 'Home') return range.min
	if (key === 'End') return range.max
	if (!INCREASE.has(key) && !DECREASE.has(key)) return undefined
	const horizontal = key === 'ArrowRight' || key === 'ArrowLeft'
	let direction = INCREASE.has(key) ? 1 : -1
	if (horizontal && options.dir === 'rtl') direction = -direction
	if (options.inverted) direction = -direction
	const large = key === 'PageUp' || key === 'PageDown' || options.shift === true
	return snap(value + direction * range.step * (large ? 10 : 1), range)
}

const closestThumb = (values: readonly number[], value: number): number => {
	let best = 0
	for (let index = 1; index < values.length; index++) {
		const distance = Math.abs(values[index]! - value)
		const bestDistance = Math.abs(values[best]! - value)
		if (distance < bestDistance || (distance === bestDistance && value > values[index]!)) best = index
	}
	return best
}

const setThumb = (
	values: readonly number[],
	index: number,
	value: number,
	minGap: number,
): { values: number[]; index: number } | undefined => {
	const tagged = values.map((entry, at) => ({ value: at === index ? value : entry, moved: at === index }))
	tagged.sort((a, b) => a.value - b.value)
	for (let at = 1; at < tagged.length; at++) {
		if (tagged[at]!.value - tagged[at - 1]!.value < minGap) return undefined
	}
	return { values: tagged.map(entry => entry.value), index: tagged.findIndex(entry => entry.moved) }
}

export { clamp, closestThumb, keyStep, percentOf, setThumb, snap, valueAt }
export type { Range, Track }
