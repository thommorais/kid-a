import type { JSX } from '@solidjs/web'

const callRef = <T>(ref: JSX.Ref<T>, element: T): void => {
	if (typeof ref === 'function') (ref as (element: T) => void)(element)
	else if (Array.isArray(ref)) for (const nested of ref) callRef(nested, element)
}

const mergeRefs =
	<T>(...refs: JSX.Ref<T>[]): ((element: T) => void) =>
	element => {
		for (const ref of refs) callRef(ref, element)
	}

export { mergeRefs }
