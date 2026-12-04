import { useMemo, type Ref, type RefCallback } from 'react'

const assignRef = <T>(ref: Ref<T> | undefined, node: T | null): (() => void) => {
	if (typeof ref === 'function') {
		const cleanup = ref(node)
		return typeof cleanup === 'function' ? cleanup : () => ref(null)
	}
	if (ref) ref.current = node
	return () => {
		if (ref) ref.current = null
	}
}

const mergeRefs =
	<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> =>
	node => {
		const cleanups = refs.map(ref => assignRef(ref, node))
		return () => {
			for (const cleanup of cleanups) cleanup()
		}
	}

const useMergedRef = <T>(first: Ref<T> | undefined, second: Ref<T> | undefined): RefCallback<T> =>
	useMemo(() => mergeRefs(first, second), [first, second])

export { mergeRefs, useMergedRef }
