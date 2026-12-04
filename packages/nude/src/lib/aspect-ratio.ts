type AspectRatioValue = number | `${number}` | `${number}/${number}` | `${number}:${number}`

const pairPattern = /^(\d*\.?\d+)\s*[/:]\s*(\d*\.?\d+)$/
const numberPattern = /^\d*\.?\d+$/

const readRatio = (ratio: AspectRatioValue): number => {
	if (typeof ratio === 'number') return ratio

	const text = ratio.trim()
	const pair = text.match(pairPattern)
	if (pair) return Number(pair[1]) / Number(pair[2])

	return numberPattern.test(text) ? Number(text) : Number.NaN
}

/** Width divided by height. A value that is missing, zero, negative or unreadable gives a square. */
const parseRatio = (ratio: AspectRatioValue | undefined): number => {
	if (ratio === undefined) return 1

	const value = readRatio(ratio)

	return Number.isFinite(value) && value > 0 ? value : 1
}

export { parseRatio }
export type { AspectRatioValue }
