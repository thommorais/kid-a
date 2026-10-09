import { debounce } from '@journ/fitter-happier/debounce'
import { useEffect, useState } from 'react'

const useDebouncedValue = <T>(value: T, delay: number): T => {
	const [debounced, setDebounced] = useState(value)

	useEffect(() => {
		const update = debounce(setDebounced, delay)
		update(value)
		return update.cancel
	}, [value, delay])

	return debounced
}

export { useDebouncedValue }
