type Debounced<Args extends unknown[]> = {
	(...args: Args): void
	cancel(): void
}

const debounce = <Args extends unknown[]>(fn: (...args: Args) => void, wait: number): Debounced<Args> => {
	let timer: ReturnType<typeof setTimeout> | undefined

	const debounced = (...args: Args): void => {
		clearTimeout(timer)
		timer = setTimeout(() => fn(...args), wait)
	}
	debounced.cancel = (): void => {
		clearTimeout(timer)
	}

	return debounced
}

export { debounce }

export type { Debounced }
