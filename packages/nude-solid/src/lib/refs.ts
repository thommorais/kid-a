import type { JSX } from '@solidjs/web'
const assignRef = <T>(ref: JSX.Ref<T>, element: T): void => {
	if (typeof ref === 'function') (ref as (element: T) => void)(element)
	else if (Array.isArray(ref)) for (const callback of ref) assignRef(callback, element)
}
export { assignRef }
