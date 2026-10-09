import { useCallback, useState } from 'react'
import { useCallbackRef } from './use-callback-ref'

/**
 * State that the caller may own. `value` undefined means uncontrolled: the hook
 * keeps the state and still reports every change through `onChange`.
 */
const useControllableState = <T>(
	value: T | null | undefined,
	defaultValue: T | null,
	onChange?: (value: T) => void,
): readonly [T | null, (next: T) => void] => {
	const [uncontrolled, setUncontrolled] = useState(defaultValue)
	const controlled = value !== undefined
	const reportChange = useCallbackRef(onChange)

	const setValue = useCallback(
		(next: T) => {
			if (!controlled) setUncontrolled(next)
			reportChange(next)
		},
		[controlled, reportChange],
	)

	return [controlled ? value : uncontrolled, setValue] as const
}

export { useControllableState }
