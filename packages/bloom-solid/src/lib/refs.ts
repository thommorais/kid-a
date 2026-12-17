import type { JSX } from '@solidjs/web'

const attachRef = <T>(ref: JSX.Ref<T> | undefined, element: T): void => {
	if (typeof ref === 'function') (ref as (element: T) => void)(element)
	else if (Array.isArray(ref)) for (const nested of ref) attachRef(nested, element)
}

export { attachRef }
