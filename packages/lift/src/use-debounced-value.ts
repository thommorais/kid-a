import { debounce } from '@journ/fitter-happier'
import { useEffect, useState } from 'react'

export function useDebouncedValue<T>(value: T, delay: number): T {
	const [debounced, setDebounced] = useState(value)

	useEffect(() => {
		const update = debounce(setDebounced, delay)
		update(value)
		return update.cancel
	}, [value, delay])

	return debounced
}
