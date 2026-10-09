/** Keeps `value` inside the optional bounds. */
const clamp = (value: number, min: number = -Infinity, max: number = Infinity): number => {
	if (min > max) {
		throw new RangeError(`clamp: min (${min}) must not be greater than max (${max})`)
	}
	return Math.min(Math.max(value, min), max)
}

export { clamp }
